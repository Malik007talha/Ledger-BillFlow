import Invoice, { OPEN_STATUSES } from '../models/Invoice.js';
import Business from '../models/Business.js';
import DunningRecord from '../models/DunningRecord.js';
import { generateInvoiceNumber } from '../utils/generateInvoiceNumber.js';
import { calculateInvoiceTotal } from '../utils/calculateInvoiceTotal.js';
import { addDays } from '../utils/calculateBillingDate.js';
import { ApiError } from '../utils/apiResponse.js';
import { getSettings, startDunning } from './dunning.service.js';
import { notifyInvoice } from './notification.service.js';

export async function createInvoice({ businessId, customerId, lineItems, discountBps = 0, status = 'pending', ...extra }) {
  const [settings, business] = await Promise.all([getSettings(businessId), Business.findById(businessId)]);
  const totals = calculateInvoiceTotal(lineItems, { discountBps, taxBps: settings.taxRateBps });
  const now = new Date();
  return Invoice.create({
    businessId,
    customerId,
    currency: business.currency,
    status: totals.total === 0 ? 'paid' : status,
    paidAt: totals.total === 0 ? now : undefined,
    number: await generateInvoiceNumber(businessId, settings.invoicePrefix),
    issueDate: now,
    dueDate: addDays(now, settings.invoiceDueDays),
    autoChargeAt: status === 'pending' && settings.autoCharge && totals.total > 0 ? now : undefined,
    ...totals,
    ...extra,
  });
}

export async function deliverInvoice(invoice) {
  const result = await notifyInvoice('invoice-email', 'Your invoice', invoice, { attachPdf: true });
  if (result.status === 'sent') await Invoice.updateOne({ _id: invoice._id }, { emailedAt: new Date() });
  return result;
}

export async function finalizeInvoice(invoice) {
  if (invoice.status !== 'draft') throw new ApiError(400, 'Only draft invoices can be finalized');
  const settings = await getSettings(invoice.businessId);
  invoice.status = 'pending';
  invoice.issueDate = new Date();
  invoice.dueDate = addDays(invoice.issueDate, settings.invoiceDueDays);
  if (settings.autoCharge) invoice.autoChargeAt = new Date();
  await invoice.save();
  if (settings.emailInvoices) await deliverInvoice(invoice);
  return invoice;
}

export async function cancelInvoice(invoice) {
  if (!['draft', ...OPEN_STATUSES].includes(invoice.status)) throw new ApiError(400, 'This invoice cannot be cancelled');
  invoice.status = 'cancelled';
  invoice.nextRetryAt = undefined;
  invoice.finalActionAt = undefined;
  invoice.autoChargeAt = undefined;
  await invoice.save();
  await DunningRecord.updateMany({ invoiceId: invoice._id, status: 'scheduled' }, { status: 'cancelled' });
  return invoice;
}

export async function markOverdueInvoices(now = new Date()) {
  const due = await Invoice.find({
    $or: [
      { status: 'pending', dueDate: { $lt: now } },
      { status: 'failed', dueDate: { $lt: now } },
    ],
  }).select('_id').limit(1000);
  for (const { _id } of due) {
    await Invoice.updateOne({ _id, status: { $in: ['pending', 'failed'] } }, { status: 'overdue' });
    await startDunning(_id);
  }
  return due.length;
}
