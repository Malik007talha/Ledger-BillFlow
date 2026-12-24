import Customer from '../models/Customer.js';
import User from '../models/User.js';
import * as service from '../services/customer.service.js';
import { ok, notFoundError, ApiError } from '../utils/apiResponse.js';
import { paginate, escapeRegex } from '../utils/paginate.js';
import { sendTemplate } from '../services/email.service.js';
import { env } from '../config/environment.js';

const owned = async (req) => {
  const customer = await Customer.findOne({ _id: req.params.id, businessId: req.businessId });
  if (!customer) throw notFoundError('Customer');
  return customer;
};

export async function list(req, res) {
  const filter = {
    businessId: req.businessId,
    archived: req.query.status === 'archived',
    accountDeleted: { $ne: true },
  };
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

  let customer;

  try {
    customer = await Customer.create({
      ...customerData,
      businessId: req.businessId,
      userId: user._id,
    });
  } 
    catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }

  let emailStatus = 'failed';

  try {
    const emailResult = await sendTemplate({
      template: 'welcome-email',
      to: customer.email,
      subject: 'Your Ledger BillFlow Customer Account',
      businessId: req.businessId,
      customerId: customer._id,
      data: {
        name: customer.name,
        email: customer.email,
        temporaryPassword: password,
        link: `${env.clientUrl}/portal`,
      },
    });

    emailStatus = emailResult.status;
  } catch (error) {
    console.error('Welcome email error:', error.message);
  }

  const message = emailStatus === 'sent'
    ? 'Customer created successfully and welcome email sent.'
    : 'Customer created successfully, but welcome email could not be sent. You can retry later.';

  return ok(res, customer, { status: 201, message });
}

export async function update(req, res) {
  const customer = await owned(req);

  if (customer.accountDeleted) {
    throw new ApiError(409, 'Cannot update a permanently deleted customer.');
  }

  if (customer.email !== req.body.email) customer.userId = undefined;

  customer.set(req.body);
  await customer.save();

  return ok(res, customer);
}
export async function restore(req, res) {
  const customer = await owned(req);

  if (customer.accountDeleted) {
    throw new ApiError(409, 'A permanently deleted customer account cannot be restored.');
  }
customer.archived = false;
  await customer.save();

  return ok(res, customer);
}

export async function permanentlyDelete(req, res) {
  await service.permanentlyDeleteCustomer(await owned(req));

  return ok(res, null, {
    message: 'Customer portal account permanently deleted. Financial records have been retained.',
  });
}


export async function invite(req, res) {
  const customer = await owned(req);

  if (customer.accountDeleted) {
    throw new ApiError(409, 'Cannot invite a permanently deleted customer.');
  }

  const result = await service.inviteToPortal(customer);

  return ok(res, result, {
    message: result.status === 'sent'
      ? 'Invitation sent'
      : `Portal access created, but the email was ${result.status}: ${result.error}`,
  });
}
