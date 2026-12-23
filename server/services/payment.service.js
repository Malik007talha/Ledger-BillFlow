import mongoose from 'mongoose';
import Invoice, { OPEN_STATUSES } from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import PaymentAttempt from '../models/PaymentAttempt.js';
import Customer from '../models/Customer.js';
import { getGateway } from '../integrations/payments/paymentFactory.js';
import { ApiError } from '../utils/apiResponse.js';
import { addDays } from '../utils/calculateBillingDate.js';
import { chargeKey, intentKey } from '../utils/paymentIdempotency.js';
import { getSettings, resolveDunning, startDunning } from './dunning.service.js';
import { notifyInvoice } from './notification.service.js';

async function markInvoicePaid(invoiceId) {
  // Only the caller that performs the transition sends the confirmation.
  const invoice = await Invoice.findOneAndUpdate(
    { _id: invoiceId, status: { $ne: 'paid' } },
    { $set: { status: 'paid', paidAt: new Date() }, $unset: { nextRetryAt: 1, finalActionAt: 1, autoChargeAt: 1 } },
    { new: true },
  );
  if (!invoice) return;
  await resolveDunning(invoice);
  await notifyInvoice('payment-success', 'Payment received', invoice);
}

async function upsertPayment(invoice, gateway, ref, fields) {
  const filter = ref ? { gateway, transactionRef: ref } : { _id: new mongoose.Types.ObjectId() };
  return Payment.findOneAndUpdate(filter, {
    $set: { ...fields, gateway },
    $setOnInsert: {
      businessId: invoice.businessId,
      customerId: invoice.customerId,
      invoiceId: invoice._id,
      currency: invoice.currency,
      amount: invoice.total,
    },
  }, { upsert: true, new: true });
}

/**
 * The single place a gateway result changes our records. Used by confirmation,
 * webhooks and scheduled charges, and safe to call repeatedly.
 */
export async function applyResult(result, gatewayName = 'stripe') {
  const invoice = result.invoiceId
    ? await Invoice.findById(result.invoiceId)
    : null;
  if (!invoice) return null;
  if (result.amount !== invoice.total || result.currency !== invoice.currency) {
    throw new ApiError(409, 'Gateway amount does not match the invoice. Review this transaction manually.');
  }

  const existing = result.ref
    ? await Payment.findOne({ gateway: gatewayName, transactionRef: result.ref })
    : null;
  // A late failure event must never override a verified success.
  if (existing?.status === 'succeeded') { await markInvoicePaid(invoice._id); return existing; }

  if (result.status === 'succeeded') {
    const payment = await upsertPayment(invoice, gatewayName, result.ref, {
      status: 'succeeded', paidAt: new Date(), failureReason: null,
    });
    await PaymentAttempt.updateMany({ paymentId: payment._id }, { status: 'succeeded' });
    if (result.saveMethod && result.paymentMethodId) {
      await Customer.updateOne({ _id: invoice.customerId }, { stripePaymentMethodId: result.paymentMethodId });
    }
    await markInvoicePaid(invoice._id);
    return payment;
  }

  if (result.status === 'failed') {
    const isNew = existing?.status !== 'failed';
    const payment = await upsertPayment(invoice, gatewayName, result.ref, {
      status: 'failed', failureReason: result.failureReason,
    });
    const changed = await Invoice.findOneAndUpdate(
      { _id: invoice._id, status: { $in: OPEN_STATUSES } }, { status: 'failed' }, { new: true },
    );
    if (changed) {
      await startDunning(invoice._id);
      if (isNew) await notifyInvoice('payment-failed', 'Payment failed', changed);
    }
    return payment;
  }

  return upsertPayment(invoice, gatewayName, result.ref, { status: 'pending' });
}

/** Cancels or settles earlier unfinished intents so only one can ever be charged. */
export async function settleOpenPayments(invoice, { keepOpen = false } = {}) {
  const unfinished = await Payment.find({ invoiceId: invoice._id, gateway: 'stripe', status: { $in: ['pending', 'failed'] }, transactionRef: { $type: 'string' } })
    .sort({ createdAt: -1 });
  const gateway = getGateway('stripe');
  for (const payment of unfinished) {
    const result = await gateway.retrieve(payment.transactionRef);
    if (result.status === 'succeeded') {
      await applyResult(result);
      throw new ApiError(409, 'This invoice has already been paid');
    }
    if (result.status === 'processing') throw new ApiError(409, 'A payment for this invoice is still processing');
    if (result.status === 'cancelled') continue;
    if (keepOpen) return result;
    await gateway.cancel(result.ref);
    if (payment.status === 'pending') await Payment.updateOne({ _id: payment._id }, { status: 'cancelled' });
  }
  return null;
}

export async function createCheckout(invoice, customer, saveMethod) {
  if (!OPEN_STATUSES.includes(invoice.status)) throw new ApiError(400, 'This invoice cannot be paid');
  if (invoice.total < 1) throw new ApiError(400, 'Nothing to pay');
  if (await PaymentAttempt.exists({ invoiceId: invoice._id, status: { $in: ['processing', 'review'] } })) {
    throw new ApiError(409, 'An automatic charge is in progress for this invoice');
  }
  const open = await settleOpenPayments(invoice, { keepOpen: true });
  if (open && Boolean(open.saveMethod) === Boolean(saveMethod)) return open;
  if (open) {
    await getGateway('stripe').cancel(open.ref);
    await Payment.updateOne({ gateway: 'stripe', transactionRef: open.ref }, { status: 'cancelled' });
  }

  const sequence = await Payment.countDocuments({ invoiceId: invoice._id });
  const result = await getGateway('stripe').createCheckout({
    invoice, customer, saveMethod, idempotencyKey: intentKey(invoice._id, `${sequence}${saveMethod ? 's' : ''}`, invoice.total),
  });
  await applyResult({ ...result, status: 'open', invoiceId: String(invoice._id) });
  return result;
}

async function finishAttempt(attempt, invoice, result) {
  const payment = await applyResult({ ...result, invoiceId: String(invoice._id) });
  attempt.paymentId = payment?._id;
  attempt.status = result.status === 'succeeded' ? 'succeeded' : result.status === 'failed' ? 'failed' : 'processing';
  attempt.failureReason = result.failureReason;
  await attempt.save();
}

/** Off-session charge of a saved card. The attempt row is the claim that prevents double charging. */
export async function chargeInvoice(invoiceId, trigger) {
  const invoice = await Invoice.findById(invoiceId);
  if (!invoice || !OPEN_STATUSES.includes(invoice.status) || invoice.total < 1) return null;
  const customer = await Customer.findById(invoice.customerId);
  const gateway = getGateway('stripe');
  if (!gateway.isConfigured() || !customer?.stripePaymentMethodId) return null;
  if (await PaymentAttempt.exists({ invoiceId, status: { $in: ['processing', 'review'] } })) return null;
  await settleOpenPayments(invoice);

  const attemptNumber = invoice.attemptCount + 1;
  let attempt;
  try {
    attempt = await PaymentAttempt.create({ businessId: invoice.businessId, invoiceId, attemptNumber, trigger });
  } catch (err) {
    if (err.code === 11000) {
      await Invoice.updateOne({ _id: invoiceId }, { $max: { attemptCount: attemptNumber } });
      return null;
    }
    throw err;
  }
  await Invoice.updateOne({ _id: invoiceId }, { attemptCount: attemptNumber });
  const result = await gateway.chargeSaved({ invoice, customer, idempotencyKey: chargeKey(invoiceId, attemptNumber) });
  await finishAttempt(attempt, invoice, result);
  return attempt;
}

/** Resolves attempts whose outcome was lost (crash or network error). */
export async function reconcileAttempts(now = new Date()) {
  const stuck = await PaymentAttempt.find({ status: 'processing', updatedAt: { $lt: new Date(now - 10 * 60_000) } }).limit(100);
  const gateway = getGateway('stripe');
  if (!gateway.isConfigured()) return;
  for (const attempt of stuck) {
    try {
      const invoice = await Invoice.findById(attempt.invoiceId);
      let result;
      if (attempt.paymentId) {
        const payment = await Payment.findById(attempt.paymentId);
        result = await gateway.retrieve(payment.transactionRef);
      } else if (now - attempt.createdAt < 23 * 3_600_000 && OPEN_STATUSES.includes(invoice.status)) {
        // Same idempotency key: Stripe returns the original charge instead of making a new one.
        const customer = await Customer.findById(invoice.customerId);
        result = await gateway.chargeSaved({ invoice, customer, idempotencyKey: chargeKey(invoice._id, attempt.attemptNumber) });
      } else {
        attempt.status = 'review';
        attempt.failureReason = 'Outcome unknown: check this invoice in the Stripe dashboard';
        await attempt.save();
        continue;
      }
      await finishAttempt(attempt, invoice, result);
    } catch (err) {
      console.error(`Reconcile failed for attempt ${attempt._id}: ${err.message}`);
    }
  }
}

export async function processRetries(now = new Date()) {
  const due = await Invoice.find({ status: { $in: OPEN_STATUSES }, nextRetryAt: { $lte: now } }).limit(200);
  for (const invoice of due) {
    const settings = await getSettings(invoice.businessId);
    const retryCount = invoice.retryCount + 1;
    const offset = settings.retryDays[retryCount];
    const next = offset === undefined ? null : addDays(invoice.dunningStartedAt || now, offset);
    // Claim the slot first so another run cannot retry the same invoice.
    const claimed = await Invoice.updateOne(
      { _id: invoice._id, nextRetryAt: invoice.nextRetryAt },
      next ? { retryCount, nextRetryAt: next } : { retryCount, $unset: { nextRetryAt: 1 } },
    );
    if (!claimed.modifiedCount) continue;
    try {
      const attempt = await chargeInvoice(invoice._id, 'retry');
      if (attempt && next) { attempt.nextRetryAt = next; await attempt.save(); }
    } catch (err) {
      console.error(`Retry failed for invoice ${invoice.number}: ${err.message}`);
    }
  }
}

/** Merchant records money received outside the gateway (cash, bank transfer). */
export async function recordManualPayment(invoice, note) {
  if (!OPEN_STATUSES.includes(invoice.status)) throw new ApiError(400, 'Only unpaid invoices can be settled');
  if (await PaymentAttempt.exists({ invoiceId: invoice._id, status: 'processing' })) {
    throw new ApiError(409, 'A card charge is in progress');
  }
  if (getGateway('stripe').isConfigured()) await settleOpenPayments(invoice);
  const payment = await Payment.create({
    businessId: invoice.businessId,
    customerId: invoice.customerId,
    invoiceId: invoice._id,
    currency: invoice.currency,
    amount: invoice.total,
    gateway: 'manual',
    status: 'succeeded',
    paidAt: new Date(),
    note,
  });
  await markInvoicePaid(invoice._id);
  return payment;
}
