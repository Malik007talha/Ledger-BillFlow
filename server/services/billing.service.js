
import Subscription from '../models/Subscription.js';
import Invoice from '../models/Invoice.js';
import { calculateBillingDate } from '../utils/calculateBillingDate.js';
import { createInvoice, deliverInvoice } from './invoice.service.js';
import { getSettings } from './dunning.service.js';
import { chargeInvoice } from './payment.service.js';
import {
  notifySubscription,
  notifySubscriptionActivated,
} from './notification.service.js';

const BILLABLE = ['trialing', 'active', 'past_due'];

/**
 * Bills one period. Running it twice is harmless: the unique index rejects a
 * second invoice and the subscription only advances from the index it was read at.
 */
export async function billSubscription(subscriptionId, now = new Date()) {
  const sub = await Subscription.findById(subscriptionId).populate('planId', 'name');

  if (
    !sub ||
    !BILLABLE.includes(sub.status) ||
    !sub.nextBillingDate ||
    sub.nextBillingDate > now
  ) {
    return null;
  }

  if (sub.cancelAtPeriodEnd) return null;
  if (sub.totalCycles && sub.periodIndex >= sub.totalCycles) return null;

  const periodStart = calculateBillingDate(
    sub.billingAnchor,
    sub.interval,
    sub.periodIndex,
  );

  const periodEnd = calculateBillingDate(
    sub.billingAnchor,
    sub.interval,
    sub.periodIndex + 1,
  );

  let invoice;
  let created = false;

  try {
    invoice = await createInvoice({
      businessId: sub.businessId,
      customerId: sub.customerId,
      subscriptionId: sub._id,
      periodStart,
      periodEnd,
      discountBps: sub.discountBps,
      lineItems: [
        {
          description: `${sub.planId.name} (${sub.interval})`,
          quantity: 1,
          unitAmount: sub.amount,
        },
      ],
    });

    created = true;
  } catch (err) {
    if (err.code !== 11000) throw err;

    invoice = await Invoice.findOne({
      subscriptionId: sub._id,
      periodStart,
    });

    if (!invoice) throw err;
  }

  const advanced = await Subscription.updateOne(
    {
      _id: sub._id,
      periodIndex: sub.periodIndex,
    },
    {
      periodIndex: sub.periodIndex + 1,
      currentPeriodStart: periodStart,
      currentPeriodEnd: periodEnd,
      nextBillingDate: periodEnd,
      ...(sub.status === 'trialing' && { status: 'active' }),
    },
  );

  // Deliver the invoice if it was newly created.
  if (created && invoice.status === 'pending') {
    const settings = await getSettings(sub.businessId);

    if (settings.emailInvoices) {
      await deliverInvoice(invoice);
    }
  }

  // Send the subscription activation email only once.
  // This also handles trial subscriptions when they become active.
  if (advanced.modifiedCount) {
    const activeSubscription = await Subscription.findOne({
      _id: sub._id,
      status: 'active',
      activationEmailSentAt: null,
    });

    if (activeSubscription) {
      try {
        const emailResult = await notifySubscriptionActivated(
          activeSubscription,
          sub.planId.name,
        );

        if (emailResult.status === 'sent') {
          await Subscription.updateOne(
            {
              _id: activeSubscription._id,
              activationEmailSentAt: null,
            },
            {
              $set: {
                activationEmailSentAt: new Date(),
              },
            },
          );
        }
      } catch (error) {
        console.error(
          `Subscription activation email failed for ${sub._id}:`,
          error.message,
        );
      }
    }
  }

  // Send renewal notification for subsequent billing periods.
  if (advanced.modifiedCount && sub.periodIndex > 0) {
    await notifySubscription(
      'subscription-renewal',
      'Subscription renewed',
      {
        businessId: sub.businessId,
        customerId: sub.customerId,
        currentPeriodEnd: periodEnd,
      },
      sub.planId.name,
    );
  }

  return invoice;
}

export async function generateDueInvoices(now = new Date()) {
  const due = await Subscription.find({
    status: { $in: BILLABLE },
    nextBillingDate: { $lte: now },
    cancelAtPeriodEnd: false,
  })
    .select('_id')
    .limit(1000);

  for (const { _id } of due) {
    try {
      await billSubscription(_id, now);
    } catch (err) {
      console.error(`Billing failed for subscription ${_id}: ${err.message}`);
    }
  }
}

/** Charges newly issued invoices for customers with a saved card. */
export async function chargeNewInvoices(now = new Date()) {
  const invoices = await Invoice.find({
    status: 'pending',
    autoChargeAt: { $lte: now },
  })
    .select('_id')
    .limit(500);

  for (const { _id } of invoices) {
    try {
      await chargeInvoice(_id, 'auto');
      await Invoice.updateOne({ _id }, { $unset: { autoChargeAt: 1 } });
    } catch (err) {
      console.error(
        `Automatic charge failed for invoice ${_id}: ${err.message}`,
      );
    }
  }
}
