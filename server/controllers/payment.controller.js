import Payment from '../models/Payment.js';
import PaymentAttempt from '../models/PaymentAttempt.js';
import { gatewayStatus } from '../integrations/payments/paymentFactory.js';
import { ok, notFoundError } from '../utils/apiResponse.js';
import { paginate } from '../utils/paginate.js';

const populate = [{ path: 'customerId', select: 'name email' }, { path: 'invoiceId', select: 'number status' }];

export async function list(req, res) {
  const filter = { businessId: req.businessId };
  if (['pending', 'succeeded', 'failed'].includes(req.query.status)) filter.status = req.query.status;
  const { items, meta } = await paginate(Payment, filter, req.query, { populate });
  return ok(res, items, { meta });
}

export async function get(req, res) {
  const payment = await Payment.findOne({ _id: req.params.id, businessId: req.businessId }).populate(populate).lean();
  if (!payment) throw notFoundError('Payment');
  const attempts = await PaymentAttempt.find({ invoiceId: payment.invoiceId?._id }).sort({ attemptNumber: 1 }).lean();
  return ok(res, { payment, attempts });
}

export const gateways = (req, res) => ok(res, gatewayStatus());
