import mongoose from 'mongoose';
import Customer from '../models/Customer.js';
import Subscription from '../models/Subscription.js';
import Invoice from '../models/Invoice.js';
import Payment from '../models/Payment.js';
import Business from '../models/Business.js';
import { calculateMRR } from '../utils/calculateMRR.js';
import { calculateChurn } from '../utils/calculateChurn.js';
import { addDays } from '../utils/calculateBillingDate.js';

const monthKey = (d) => d.toISOString().slice(0, 7);
const net = { $subtract: ['$amount', '$refundedAmount'] };
const byMonth = (field) => ({ $dateToString: { format: '%Y-%m', date: `$${field}` } });

export async function dashboardStats(businessId) {
  const id = new mongoose.Types.ObjectId(String(businessId));
  const windowStart = addDays(new Date(), -30);

  const [business, paying, activeCount, customers, revenue, open, payments, liveAtStart, lost] = await Promise.all([
    Business.findById(id).lean(),
    Subscription.find({ businessId: id, status: { $in: ['active', 'past_due'] } }).select('amount interval discountBps').lean(),
    Subscription.countDocuments({ businessId: id, status: { $in: ['active', 'trialing'] } }),
    Customer.countDocuments({ businessId: id, archived: false }),
    Payment.aggregate([{ $match: { businessId: id, status: 'succeeded' } }, { $group: { _id: null, total: { $sum: net } } }]),
    Invoice.aggregate([
      { $match: { businessId: id, status: { $in: ['pending', 'overdue', 'failed'] } } },
      { $group: { _id: { $cond: [{ $lt: ['$dueDate', new Date()] }, 'overdue', 'pending'] }, amount: { $sum: '$total' }, count: { $sum: 1 } } },
    ]),
    Payment.aggregate([{ $match: { businessId: id } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Subscription.countDocuments({
      businessId: id, startDate: { $lt: windowStart }, $or: [{ endedAt: null }, { endedAt: { $gte: windowStart } }],
    }),
    Subscription.countDocuments({ businessId: id, startDate: { $lt: windowStart }, endedAt: { $gte: windowStart } }),
  ]);

  const openBy = Object.fromEntries(open.map((o) => [o._id, o]));
  const payBy = Object.fromEntries(payments.map((p) => [p._id, p.count]));
  return {
    currency: business.currency,
    mrr: calculateMRR(paying),
    totalRevenue: revenue[0]?.total || 0,
    activeSubscriptions: activeCount,
    totalCustomers: customers,
    churnRate: calculateChurn(liveAtStart, lost),
    pendingAmount: openBy.pending?.amount || 0,
    pendingCount: openBy.pending?.count || 0,
    overdueAmount: openBy.overdue?.amount || 0,
    overdueCount: openBy.overdue?.count || 0,
    successfulPayments: payBy.succeeded || 0,
    failedPayments: payBy.failed || 0,
  };
}

export async function trends(businessId, months = 12) {
  const id = new mongoose.Types.ObjectId(String(businessId));
  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - months + 1, 1));
  const group = (Model, field, extra = {}, sum = 1) => Model.aggregate([
    { $match: { businessId: id, [field]: { $gte: from }, ...extra } },
    { $group: { _id: byMonth(field), value: { $sum: sum } } },
  ]);

  const results = await Promise.all([
    group(Payment, 'paidAt', { status: 'succeeded' }, net),
    group(Customer, 'createdAt'),
    group(Subscription, 'createdAt'),
    group(Subscription, 'endedAt'),
  ]);
  const [revenue, customers, started, ended] = results.map((rows) => new Map(rows.map((r) => [r._id, r.value])));

  return Array.from({ length: months }, (_, i) => {
    const key = monthKey(new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + i, 1)));
    return {
      month: key,
      revenue: revenue.get(key) || 0,
      newCustomers: customers.get(key) || 0,
      newSubscriptions: started.get(key) || 0,
      endedSubscriptions: ended.get(key) || 0,
    };
  });
}
