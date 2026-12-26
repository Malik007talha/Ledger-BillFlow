
import Customer from '../models/Customer.js';
import User from '../models/User.js';
import Business from '../models/Business.js';
import * as service from '../services/customer.service.js';
import { ok, notFoundError, ApiError } from '../utils/apiResponse.js';
import { paginate, escapeRegex } from '../utils/paginate.js';
import { sendTemplate } from '../services/email.service.js';
import { env } from '../config/environment.js';

const owned = async (req) => {
  const customer = await Customer.findOne({
    _id: req.params.id,
    businessId: req.businessId,
  });

  if (!customer) throw notFoundError('Customer');

  return customer;
};

export async function list(req, res) {
  const filter = {
    businessId: req.businessId,
    archived: req.query.status === 'archived',
  };

  if (req.query.search) {
    const re = new RegExp(
      escapeRegex(String(req.query.search)),
      'i',
    );

    filter.$or = [
      { name: re },
      { email: re },
      { company: re },
      { phone: re },
    ];
  }

  const { items, meta } = await paginate(Customer, filter, req.query);

  return ok(res, items, { meta });
}

export const get = async (req, res) =>
  ok(res, await service.customerProfile(await owned(req)));

export async function create(req, res) {
  const { password, confirmPassword, ...customerData } = req.body;

  // Prevent creating another customer account with an existing email.
  if (await User.exists({ email: customerData.email })) {
    throw new ApiError(
      409,
      'An account with this email already exists. Use another email.',
    );
  }

  // Get business and merchant details for the welcome email.
  const business = await Business.findById(req.businessId)
    .populate('ownerId', 'name')
    .lean();

  if (!business) {
    throw notFoundError('Business');
  }

  const merchantName = business.ownerId?.name || business.name;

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
  } catch (error) {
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
        businessName: business.name,
        merchantName,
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

  return ok(res, customer, {
    status: 201,
    message,
  });
}

export async function update(req, res) {
  const customer = await owned(req);

  if (customer.email !== req.body.email) {
    customer.userId = undefined;
  }

  customer.set(req.body);
  await customer.save();

  return ok(res, customer);
}

export async function archive(req, res) {
  const customer = await owned(req);
  const result = await service.archiveCustomer(customer);

  return ok(res, result, {
    message: 'Customer archived successfully.',
  });
}

export async function restore(req, res) {
  const customer = await owned(req);

  customer.archived = false;
  await customer.save();

  return ok(res, customer);
}

export async function disableAccount(req, res) {
  const customer = await owned(req);

  if (customer.accountDisabled) {
    throw new ApiError(409, 'Customer account is already disabled.');
  }

  customer.accountDisabled = true;
  customer.accountDisabledAt = new Date();

  await customer.save();

  // Invalidate existing customer login sessions.
  if (customer.userId) {
    await User.updateOne(
      { _id: customer.userId, role: 'customer' },
      { $inc: { tokenVersion: 1 } },
    );
  }

  return ok(res, customer, {
    message: 'Customer account disabled successfully.',
  });
}

export async function enableAccount(req, res) {
  const customer = await owned(req);

  if (!customer.accountDisabled) {
    throw new ApiError(409, 'Customer account is already enabled.');
  }

  customer.accountDisabled = false;
  customer.accountDisabledAt = null;

  await customer.save();

  return ok(res, customer, {
    message: 'Customer account enabled successfully.',
  });
}
