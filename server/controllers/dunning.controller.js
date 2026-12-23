import DunningRecord from '../models/DunningRecord.js';
import PaymentAttempt from '../models/PaymentAttempt.js';
import Invoice, { OPEN_STATUSES } from '../models/Invoice.js';
import { ok } from '../utils/apiResponse.js';
import { paginate } from '../utils/paginate.js';

const populate = [{ path: 'customerId', select: 'name email' }, { path: 'invoiceId', select: 'number status total currency' }];

export async function reminders(req, res) {
  const filter = { businessId: req.businessId };
  if (req.query.status) filter.status = String(req.query.status);
  const { items, meta } = await paginate(DunningRecord, filter, req.query, { populate, sort: { scheduledFor: -1 } });
  return ok(res, items, { meta });
}

export async function attempts(req, res) {
  const { items, meta } = await paginate(PaymentAttempt, { businessId: req.businessId }, req.query,
    { populate: { path: 'invoiceId', select: 'number' } });
  return ok(res, items, { meta });
}

export async function queue(req, res) {
  const { items, meta } = await paginate(Invoice,
    { businessId: req.businessId, status: { $in: OPEN_STATUSES }, dunningStartedAt: { $ne: null } }, req.query,
    { populate: { path: 'customerId', select: 'name email' }, sort: { dueDate: 1 } });
  return ok(res, items, { meta });
}
