import Invoice, { OPEN_STATUSES } from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import Subscription from '../models/Subscription.js';
import Customer from '../models/Customer.js';
import { findOwnedCustomers } from '../services/customer.service.js';
import { cancelSubscription, resumeSubscription } from '../services/subscription.service.js';
import { applyResult, createCheckout } from '../services/payment.service.js';
import { getSettings } from '../services/dunning.service.js';
import { getGateway } from '../integrations/payments/paymentFactory.js';
import { env } from '../config/environment.js';
import { sendPdf } from './invoice.controller.js';
import { ok, notFoundError, ApiError } from '../utils/apiResponse.js';
import { paginate } from '../utils/paginate.js';

// Every portal query is limited to customer records linked to the signed-in user.
const myIds = async (req) => (await findOwnedCustomers(req.user._id)).map((c) => c._id);
const visible = async (req) => ({ customerId: { $in: await myIds(req) }, status: { $ne: 'draft' } });

async function myInvoice(req) {
  const invoice = await Invoice.findOne({ _id: req.params.id, ...(await visible(req)) });
  if (!invoice) throw notFoundError('Invoice');
  return invoice;
}

async function mySubscription(req) {
  const sub = await Subscription.findOne({ _id: req.params.id, customerId: { $in: await myIds(req) } });
  if (!sub) throw notFoundError('Subscription');
  return sub;
}

export async function dashboard(req, res) {
  const filter = await visible(req);
  const [subscriptions, open, recent] = await Promise.all([
    Subscription.find({ customerId: filter.customerId, status: { $nin: ['cancelled', 'expired'] } })
      .populate('planId', 'name').populate('businessId', 'name').lean(),
    Invoice.find({ ...filter, status: { $in: OPEN_STATUSES } }).sort({ dueDate: 1 }).limit(50).lean(),
    Invoice.find(filter).sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  return ok(res, { subscriptions, openInvoices: open, recentInvoices: recent });
}

export async function subscriptions(req, res) {
  const items = await Subscription.find({ customerId: { $in: await myIds(req) } })
    .populate('planId', 'name description').populate('businessId', 'name').sort({ createdAt: -1 }).lean();
  const withPolicy = await Promise.all(items.map(async (s) => ({
    ...s, cancellationPolicy: (await getSettings(s.businessId._id)).customerCancellation,
  })));
  return ok(res, withPolicy);
}

export async function cancel(req, res) {
  const sub = await mySubscription(req);
  const { customerCancellation } = await getSettings(sub.businessId);
  if (customerCancellation === 'disabled') throw new ApiError(403, 'Please contact the business to cancel');
  return ok(res, await cancelSubscription(sub, { atPeriodEnd: customerCancellation === 'period_end' }));
}

export const resume = async (req, res) => ok(res, await resumeSubscription(await mySubscription(req)));

export async function invoices(req, res) {
  const { items, meta } = await paginate(Invoice, await visible(req), req.query);
  return ok(res, items, { meta });
}

export async function invoice(req, res) {
  const doc = await myInvoice(req);
  await doc.populate('businessId', 'name email address');
  return ok(res, {
    invoice: doc,
    stripePublishableKey: getGateway('stripe').isConfigured() ? env.stripe.publishableKey || null : null,
  });
}

export const pdf = async (req, res) => sendPdf(res, await myInvoice(req));

export async function pay(req, res) {
  const doc = await myInvoice(req);
  const customer = await Customer.findById(doc.customerId);
  const result = await createCheckout(doc, customer, req.body.saveCard);
  return ok(res, { clientSecret: result.clientSecret, paymentIntentId: result.ref });
}

export async function confirm(req, res) {
  const doc = await myInvoice(req);
  // Status comes from Stripe, never from the browser.
  const result = await getGateway('stripe').retrieve(req.body.paymentIntentId);
  if (result.invoiceId !== String(doc._id)) throw new ApiError(400, 'Payment does not belong to this invoice');
  await applyResult(result);
  return ok(res, { status: result.status, failureReason: result.failureReason });
}

export async function payments(req, res) {
  const { items, meta } = await paginate(Payment, { customerId: { $in: await myIds(req) } }, req.query,
    { populate: { path: 'invoiceId', select: 'number' } });
  return ok(res, items, { meta });
}

export async function account(req, res) {
  const customers = await Customer.find({
    userId: req.user._id,
    archived: false,
    accountDisabled: { $ne: true },
    })
    .select('name email phone company taxId address businessId stripePaymentMethodId')
    .populate('businessId', 'name').lean();
  return ok(res, customers.map(({ stripePaymentMethodId, ...c }) => ({ ...c, hasSavedCard: Boolean(stripePaymentMethodId) })));
}

async function myCustomer(req) {
  const customer = await Customer.findOne({
    _id: req.params.id,
    userId: req.user._id,
    archived: false,
    accountDisabled: { $ne: true },
    });
    if (!customer) throw notFoundError('Account');
  return customer;
}

export async function updateAccount(req, res) {
  const customer = await myCustomer(req);
  customer.set(req.body);
  await customer.save();
  return ok(res, null, { message: 'Billing details saved' });
}

export async function removeCard(req, res) {
  const customer = await myCustomer(req);
  customer.stripePaymentMethodId = undefined;
  await customer.save();
  return ok(res, null, { message: 'Saved card removed' });
}
