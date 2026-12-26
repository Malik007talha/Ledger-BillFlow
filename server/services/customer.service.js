
import Customer from '../models/Customer.js';
import Subscription, { LIVE_STATUSES } from '../models/Subscription.js';
import Invoice, { OPEN_STATUSES } from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import { ApiError } from '../utils/apiResponse.js';

export async function customerProfile(customer) {
  const filter = {
    businessId: customer.businessId,
    customerId: customer._id,
  };

  const [subscriptions, invoices, payments, open] = await Promise.all([
    Subscription.find(filter)
      .populate('planId', 'name')
      .sort({ createdAt: -1 })
      .lean(),

    Invoice.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),

    Payment.find(filter)
      .populate('invoiceId', 'number')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean(),

    Invoice.aggregate([
      { $match: { ...filter, status: { $in: OPEN_STATUSES } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
  ]);

  return {
    customer,
    subscriptions,
    invoices,
    payments,
    outstanding: open[0]?.total || 0,
  };
}

export async function archiveCustomer(customer) {
  if (await Subscription.exists({
    customerId: customer._id,
    status: { $in: LIVE_STATUSES },
  })) {
    throw new ApiError(
      409,
      'Cancel this customer\'s subscriptions before archiving'
    );
  }

  customer.archived = true;
  return customer.save();
}

export const findOwnedCustomers = (userId) => Customer.find({
  userId,
  archived: false,
  accountDisabled: { $ne: true },
});
