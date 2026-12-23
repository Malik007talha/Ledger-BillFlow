import BusinessSettings from '../models/BusinessSettings.js';
import DunningRecord from '../models/DunningRecord.js';
import Invoice, { OPEN_STATUSES } from '../models/Invoice.js';
import Subscription from '../models/Subscription.js';
import { addDays, calculateBillingDate } from '../utils/calculateBillingDate.js';
import { notifyInvoice, notifySubscription } from './notification.service.js';

export const getSettings = (businessId) => BusinessSettings.findOneAndUpdate(
  { businessId }, { $setOnInsert: { businessId } }, { upsert: true, new: true },
);

/** Idempotent: safe to call on every failure and every overdue sweep. */
export async function startDunning(invoiceId) {
  const invoice = await Invoice.findById(invoiceId);
  if (!invoice || !OPEN_STATUSES.includes(invoice.status)) return;
  const settings = await getSettings(invoice.businessId);

  if (!invoice.dunningStartedAt) {
    const now = new Date();
    await Invoice.updateOne({ _id: invoice._id, dunningStartedAt: null }, {
      dunningStartedAt: now,
      finalActionAt: addDays(now, settings.finalActionAfterDays),
      ...(settings.retryDays.length && { nextRetryAt: addDays(now, settings.retryDays[0]) }),
    });
    invoice.dunningStartedAt = now;
  }

  await Promise.all(settings.reminderDays.map((offset, stage) => DunningRecord.updateOne(
    { invoiceId: invoice._id, stage },
    { $setOnInsert: {
      businessId: invoice.businessId,
      customerId: invoice.customerId,
      scheduledFor: addDays(invoice.dunningStartedAt, offset),
    } },
    { upsert: true },
  )));

  if (invoice.subscriptionId) {
    await Subscription.updateOne(
      { _id: invoice.subscriptionId, status: { $in: ['active', 'trialing'] } }, { status: 'past_due' },
    );
  }
}

/** Sends due reminders. Each record is claimed atomically so it is sent at most once. */
export async function sendDueReminders(now = new Date()) {
  let sent = 0;
  for (;;) {
    const record = await DunningRecord.findOneAndUpdate(
      { status: 'scheduled', scheduledFor: { $lte: now } }, { status: 'sending' }, { new: true },
    );
    if (!record) return sent;
    const invoice = await Invoice.findById(record.invoiceId).lean();
    if (!invoice || !OPEN_STATUSES.includes(invoice.status)) {
      record.status = 'cancelled';
    } else {
      const result = await notifyInvoice('payment-reminder', 'Payment reminder', invoice);
      record.status = result.status;
      record.error = result.error;
      if (result.status === 'sent') { record.sentAt = new Date(); sent += 1; }
    }
    await record.save();
  }
}

export async function applyFinalActions(now = new Date()) {
  const invoices = await Invoice.find({
    status: { $in: OPEN_STATUSES }, finalActionAt: { $lte: now },
  }).limit(500);

  for (const invoice of invoices) {
    const settings = await getSettings(invoice.businessId);
    if (invoice.subscriptionId && settings.finalAction !== 'none') {
      const update = settings.finalAction === 'cancel'
        ? { status: 'cancelled', endedAt: now, nextBillingDate: null }
        : { status: 'suspended' };
      const sub = await Subscription.findOneAndUpdate(
        { _id: invoice.subscriptionId, status: { $in: ['active', 'past_due', 'trialing'] } }, update, { new: true },
      ).populate('planId', 'name');
      if (sub && settings.finalAction === 'cancel') {
        await notifySubscription('subscription-cancelled', 'Subscription cancelled', { ...sub.toObject(), planId: sub.planId._id }, sub.planId.name);
      }
    }
    invoice.finalActionAt = undefined;
    invoice.nextRetryAt = undefined;
    await invoice.save();
  }
}

/** Called once an invoice is paid: stop retries and reminders and restore access. */
export async function resolveDunning(invoice) {
  await DunningRecord.updateMany({ invoiceId: invoice._id, status: 'scheduled' }, { status: 'cancelled' });
  if (!invoice.subscriptionId) return;

  const stillOwing = await Invoice.exists({
    subscriptionId: invoice.subscriptionId,
    _id: { $ne: invoice._id },
    status: { $in: OPEN_STATUSES },
    dunningStartedAt: { $ne: null },
  });
  if (stillOwing) return;

  const sub = await Subscription.findById(invoice.subscriptionId);
  if (!sub || !['past_due', 'suspended'].includes(sub.status)) return;
  if (sub.status === 'suspended') {
    // Periods that passed while suspended are not billed retroactively.
    const now = new Date();
    while (sub.nextBillingDate && sub.nextBillingDate < now) {
      sub.periodIndex += 1;
      sub.nextBillingDate = calculateBillingDate(sub.billingAnchor, sub.interval, sub.periodIndex);
    }
  }
  sub.status = 'active';
  await sub.save();
}
