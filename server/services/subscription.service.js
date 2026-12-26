import Subscription, { LIVE_STATUSES } from '../models/Subscription.js';
import Customer from '../models/Customer.js';
import Plan from '../models/Plan.js';
import { addDays, calculateBillingDate, startOfUtcDay } from '../utils/calculateBillingDate.js';
import { getExpiryReminderWindow, getDaysRemaining, isReminderAlreadySent } from '../utils/subscriptionExpiryReminder.js';
import { ApiError, notFoundError } from '../utils/apiResponse.js';
import { billSubscription } from './billing.service.js';
import {
  notifySubscription,
  notifySubscriptionExpiry,
} from './notification.service.js';

export async function createSubscription(businessId, { customerId, planId, startDate, discountBps = 0, totalCycles }) {
  const [customer, plan] = await Promise.all([
    Customer.findOne({
      _id: customerId,
      businessId,
      archived: false,
      accountDisabled: { $ne: true },
    }),
    Plan.findOne({ _id: planId, businessId, archived: false, status: 'active' }),
  ]);
  if (!customer) throw notFoundError('Customer');
  if (!plan) throw notFoundError('Active plan');

  const today = startOfUtcDay();
  const start = startDate ? startOfUtcDay(startDate) : today;
  if (start < today) throw new ApiError(400, 'Start date cannot be in the past');
  if (await Subscription.exists({ businessId, customerId, planId, status: { $in: LIVE_STATUSES } })) {
    throw new ApiError(409, 'This customer already has a live subscription to this plan');
  }

  const anchor = addDays(start, plan.trialDays);
  const sub = await Subscription.create({
    businessId,
    customerId,
    planId,
    status: plan.trialDays ? 'trialing' : 'active',
    amount: plan.amount,
    currency: plan.currency,
    interval: plan.interval,
    discountBps,
    totalCycles,
    startDate: start,
    billingAnchor: anchor,
    currentPeriodStart: start,
    currentPeriodEnd: plan.trialDays ? anchor : calculateBillingDate(anchor, plan.interval, 1),
    nextBillingDate: anchor,
  });
  await billSubscription(sub._id);
  return Subscription.findById(sub._id);
}

async function endSubscription(sub, status = 'cancelled') {
  sub.status = status;
  sub.endedAt = new Date();
  sub.nextBillingDate = null;
  await sub.save();
  const plan = await Plan.findById(sub.planId);
  if (status === 'cancelled') {
    await notifySubscription('subscription-cancelled', 'Subscription cancelled', sub, plan?.name);
  }
  return sub;
}

export async function cancelSubscription(sub, { atPeriodEnd }) {
  if (!LIVE_STATUSES.includes(sub.status)) throw new ApiError(400, 'Subscription has already ended');
  if (atPeriodEnd && sub.currentPeriodEnd > new Date()) {
    sub.cancelAtPeriodEnd = true;
    return sub.save();
  }
  return endSubscription(sub);
}

export async function resumeSubscription(sub) {
  if (!sub.cancelAtPeriodEnd || !LIVE_STATUSES.includes(sub.status)) {
    throw new ApiError(400, 'There is no pending cancellation to undo');
  }
  sub.cancelAtPeriodEnd = false;
  return sub.save();
}

/** Applies scheduled cancellations and expires fixed-term subscriptions. */
export async function processEndings(now = new Date()) {
  const ending = await Subscription.find({
    status: { $in: LIVE_STATUSES },
    $or: [
      { cancelAtPeriodEnd: true, currentPeriodEnd: { $lte: now } },
      { totalCycles: { $gt: 0 }, currentPeriodEnd: { $lte: now }, $expr: { $gte: ['$periodIndex', '$totalCycles'] } },
    ],
  }).limit(1000);
  for (const sub of ending) await endSubscription(sub, sub.cancelAtPeriodEnd ? 'cancelled' : 'expired');
}
/**
 * Sends automatic subscription expiry reminders.
 * Only fixed-term and scheduled-cancellation subscriptions qualify.
 */
export async function processExpiryReminders(now = new Date()) {
  const DAY_MS = 24 * 60 * 60 * 1000;

  const reminders = [
    { days: 7, field: 'expiryReminder7DayFor', minDays: 1 },
    { days: 1, field: 'expiryReminder1DayFor', minDays: 0 },
  ];

  let sent = 0;

  for (const reminder of reminders) {
    const { minExpiry, maxExpiry } = getExpiryReminderWindow(
      now,
      reminder.days,
      reminder.minDays,
    );

    const subscriptions = await Subscription.find({
      status: { $in: LIVE_STATUSES },
      currentPeriodEnd: {
        $gt: minExpiry,
        $lte: maxExpiry,
      },
      $or: [
        { cancelAtPeriodEnd: true },
        {
          totalCycles: { $gt: 0 },
          $expr: { $gte: ['$periodIndex', '$totalCycles'] },
        },
      ],
      $expr: {
        $ne: [
          { $ifNull: [`$${reminder.field}`, null] },
          '$currentPeriodEnd',
        ],
      },
    }).limit(1000);

    for (const subscription of subscriptions) {
      if (isReminderAlreadySent(
        subscription[reminder.field],
        subscription.currentPeriodEnd,
      )) continue;

      try {
        const daysRemaining = getDaysRemaining(
          subscription.currentPeriodEnd,
          now,
        );

        if (daysRemaining < 1 || daysRemaining > reminder.days) continue;

        const result = await notifySubscriptionExpiry(
          subscription,
          daysRemaining,
        );

        if (result.status === 'sent') {
          await Subscription.updateOne(
            {
              _id: subscription._id,
              currentPeriodEnd: subscription.currentPeriodEnd,
              $expr: {
                $ne: [
                  { $ifNull: [`$${reminder.field}`, null] },
                  '$currentPeriodEnd',
                ],
              },
            },
            {
              $set: {
                [reminder.field]: subscription.currentPeriodEnd,
              },
            },
          );

          sent += 1;
        }
      } catch (error) {
        console.error(
          `Expiry reminder failed for subscription ${subscription._id}:`,
          error.message,
        );
      }
    }
  }

  return { sent };
}
