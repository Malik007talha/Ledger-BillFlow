import Customer from '../models/Customer.js';
import User from '../models/User.js';
import Subscription, { LIVE_STATUSES } from '../models/Subscription.js';
import Invoice, { OPEN_STATUSES } from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import DunningRecord from '../models/DunningRecord.js';
import Notification from '../models/Notification.js';
import mongoose from 'mongoose';
import { ApiError } from '../utils/apiResponse.js';
import { sendPasswordLink } from './auth.service.js';
import { sendTemplate } from './email.service.js';
import { env } from '../config/environment.js';

export async function customerProfile(customer) {
  const filter = { businessId: customer.businessId, customerId: customer._id };
  const [subscriptions, invoices, payments, open] = await Promise.all([
    Subscription.find(filter).populate('planId', 'name').sort({ createdAt: -1 }).lean(),
    Invoice.find(filter).sort({ createdAt: -1 }).limit(100).lean(),
    Payment.find(filter).populate('invoiceId', 'number').sort({ createdAt: -1 }).limit(100).lean(),
    Invoice.aggregate([
      { $match: { ...filter, status: { $in: OPEN_STATUSES } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
  ]);
  return { customer, subscriptions, invoices, payments, outstanding: open[0]?.total || 0 };
}

export async function archiveCustomer(customer) {
  if (await Subscription.exists({ customerId: customer._id, status: { $in: LIVE_STATUSES } })) {
    throw new ApiError(409, 'Cancel this customer\'s subscriptions before archiving');
  }
  customer.archived = true;
  return customer.save();
}

export async function inviteToPortal(customer) {
  let user = await User.findOne({ email: customer.email }).select('+password');
  if (user && user.role !== 'customer') throw new ApiError(409, 'This email belongs to a merchant account');
  if (!user) user = await User.create({ name: customer.name, email: customer.email, role: 'customer' });
  customer.userId = user._id;
  await customer.save();
  if (!user.password) return sendPasswordLink(user, { hours: 72, subject: 'Set up your billing portal' });
  return sendTemplate({
    template: 'welcome-email', to: user.email, subject: 'New billing account in your portal',
    businessId: customer.businessId, customerId: customer._id,
    data: { name: user.name, businessName: 'billing', link: `${env.clientUrl}/portal` },
  });
}

export const findOwnedCustomers = (userId) => Customer.find({
  userId,
  archived: false,
  accountDeleted: { $ne: true },
});

export async function permanentlyDeleteCustomer(customer) {
  const current = await Customer.findOne({
    _id: customer._id,
    businessId: customer.businessId,
  });

  if (!current) {
    throw new ApiError(404, 'Customer not found');
  }

  if (current.accountDeleted) {
    throw new ApiError(409, 'Customer account is already deleted');
  }

  const userId = current.userId;

  // Preserve financial records and mark customer as deleted.
  current.accountDeleted = true;
  current.accountDeletedAt = new Date();
  current.archived = true;
  current.userId = undefined;

  await current.save();

  // Delete login only if no other customer profile uses it.
  if (userId) {
    const remainingProfiles = await Customer.countDocuments({
      userId,
      accountDeleted: { $ne: true },
    });

    if (remainingProfiles === 0) {
      await User.deleteOne({
        _id: userId,
        role: 'customer',
      });
    }
  }

  return current;
}
