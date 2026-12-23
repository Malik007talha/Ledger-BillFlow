import Customer from '../models/Customer.js';
import * as service from '../services/customer.service.js';
import { ok, notFoundError } from '../utils/apiResponse.js';
import { paginate, escapeRegex } from '../utils/paginate.js';

const owned = async (req) => {
  const customer = await Customer.findOne({ _id: req.params.id, businessId: req.businessId });
  if (!customer) throw notFoundError('Customer');
  return customer;
};

export async function list(req, res) {
  const filter = { businessId: req.businessId, archived: req.query.status === 'archived' };
  if (req.query.search) {
    const re = new RegExp(escapeRegex(String(req.query.search)), 'i');
    filter.$or = [{ name: re }, { email: re }, { company: re }, { phone: re }];
  }
  const { items, meta } = await paginate(Customer, filter, req.query);
  return ok(res, items, { meta });
}

export const get = async (req, res) => ok(res, await service.customerProfile(await owned(req)));

export async function create(req, res) {
  return ok(res, await Customer.create({ ...req.body, businessId: req.businessId }), { status: 201 });
}

export async function update(req, res) {
  const customer = await owned(req);
  // Changing the email detaches the old portal login.
  if (customer.email !== req.body.email) customer.userId = undefined;
  customer.set(req.body);
  await customer.save();
  return ok(res, customer);
}

export async function archive(req, res) {
  await service.archiveCustomer(await owned(req));
  return ok(res);
}

export async function restore(req, res) {
  const customer = await owned(req);
  customer.archived = false;
  await customer.save();
  return ok(res, customer);
}

export async function invite(req, res) {
  const result = await service.inviteToPortal(await owned(req));
  return ok(res, result, {
    message: result.status === 'sent' ? 'Invitation sent' : `Portal access created, but the email was ${result.status}: ${result.error}`,
  });
}
