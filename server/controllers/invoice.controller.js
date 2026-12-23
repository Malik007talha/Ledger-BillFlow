import Invoice, { INVOICE_STATUSES } from '../models/Invoice.js';
import Customer from '../models/Customer.js';
import Business from '../models/Business.js';
import Payment from '../models/Payment.js';
import DunningRecord from '../models/DunningRecord.js';
import * as service from '../services/invoice.service.js';
import { getGateway } from '../integrations/payments/paymentFactory.js';
import { recordManualPayment, settleOpenPayments } from '../services/payment.service.js';
import { renderInvoicePdf } from '../services/pdf.service.js';
import { ok, notFoundError, ApiError } from '../utils/apiResponse.js';
import { paginate, escapeRegex } from '../utils/paginate.js';

const owned = async (req) => {
  const invoice = await Invoice.findOne({ _id: req.params.id, businessId: req.businessId });
  if (!invoice) throw notFoundError('Invoice');
  return invoice;
};

export async function sendPdf(res, invoice) {
  const [business, customer] = await Promise.all([
    Business.findById(invoice.businessId).lean(), Customer.findById(invoice.customerId).lean(),
  ]);
  const pdf = await renderInvoicePdf(invoice, business, customer);
  res.type('application/pdf').attachment(`${invoice.number}.pdf`).send(pdf);
}

export async function list(req, res) {
  const filter = { businessId: req.businessId };
  if (INVOICE_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (req.query.search) filter.number = new RegExp(escapeRegex(String(req.query.search)), 'i');
  const { items, meta } = await paginate(Invoice, filter, req.query, { populate: { path: 'customerId', select: 'name email' } });
  return ok(res, items, { meta });
}

export async function get(req, res) {
  const invoice = await owned(req);
  await invoice.populate('customerId', 'name email company address');
  const [payments, reminders] = await Promise.all([
    Payment.find({ invoiceId: invoice._id }).sort({ createdAt: -1 }).lean(),
    DunningRecord.find({ invoiceId: invoice._id }).sort({ stage: 1 }).lean(),
  ]);
  return ok(res, { invoice, payments, reminders });
}

export async function create(req, res) {
  if (!(await Customer.exists({ _id: req.body.customerId, businessId: req.businessId, archived: false }))) {
    throw notFoundError('Customer');
  }
  const invoice = await service.createInvoice({ ...req.body, businessId: req.businessId, status: 'draft' });
  return ok(res, invoice, { status: 201 });
}

export const finalize = async (req, res) => ok(res, await service.finalizeInvoice(await owned(req)));
export async function cancel(req, res) {
  const invoice = await owned(req);
  // Void any unfinished checkout first so a cancelled invoice cannot still be paid.
  if (getGateway('stripe').isConfigured()) await settleOpenPayments(invoice);
  return ok(res, await service.cancelInvoice(invoice));
}
export const markPaid = async (req, res) => ok(res, await recordManualPayment(await owned(req), req.body.note));
export const pdf = async (req, res) => sendPdf(res, await owned(req));

export async function email(req, res) {
  const invoice = await owned(req);
  if (['draft', 'cancelled'].includes(invoice.status)) throw new ApiError(400, 'This invoice cannot be emailed');
  const result = await service.deliverInvoice(invoice);
  if (result.status !== 'sent') throw new ApiError(503, `Email ${result.status}: ${result.error}`);
  return ok(res, null, { message: 'Invoice emailed' });
}
