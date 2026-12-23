import Subscription from '../models/Subscription.js';
import Invoice from '../models/Invoice.js';
import Customer from '../models/Customer.js';
import * as service from '../services/subscription.service.js';
import { ok, notFoundError } from '../utils/apiResponse.js';
import { paginate, escapeRegex } from '../utils/paginate.js';

const populate = [{ path: 'customerId', select: 'name email' }, { path: 'planId', select: 'name' }];

const owned = async (req) => {
  const sub = await Subscription.findOne({ _id: req.params.id, businessId: req.businessId });
  if (!sub) throw notFoundError('Subscription');
  return sub;
};

export async function list(req, res) {
  const filter = { businessId: req.businessId };
  if (req.query.status) filter.status = String(req.query.status);
  if (req.query.search) {
    const re = new RegExp(escapeRegex(String(req.query.search)), 'i');
    const matches = await Customer.find({ businessId: req.businessId, $or: [{ name: re }, { email: re }] }).distinct('_id');
    filter.customerId = { $in: matches };
  }
  const { items, meta } = await paginate(Subscription, filter, req.query, { populate });
  return ok(res, items, { meta });
}

export async function get(req, res) {
  const sub = await owned(req);
  await sub.populate(populate);
  const invoices = await Invoice.find({ subscriptionId: sub._id }).sort({ createdAt: -1 }).limit(100).lean();
  return ok(res, { subscription: sub, invoices });
}

export const create = async (req, res) => ok(res, await service.createSubscription(req.businessId, req.body), { status: 201 });
export const cancel = async (req, res) => ok(res, await service.cancelSubscription(await owned(req), req.body));
export const resume = async (req, res) => ok(res, await service.resumeSubscription(await owned(req)));
