import Customer from '../models/Customer.js';
import User from '../models/User.js';
import * as service from '../services/customer.service.js';
import { ok, notFoundError, ApiError } from '../utils/apiResponse.js';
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
  const { password, confirmPassword, ...customerData } = req.body;

  if (await User.exists({ email: customerData.email })) {
    throw new ApiError(409, 'An account with this email already exists. Use another email.');
  }

  const user = await User.create({
    name: customerData.name,
    email: customerData.email,
    password,
    role: 'customer',
  });

  try {
    const customer = await Customer.create({
      ...customerData,
      businessId: req.businessId,
      userId: user._id,
    });

    return ok(res, customer, { status: 201 });
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }
}

export async function update(req, res) {
  const customer = await owned(req);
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
