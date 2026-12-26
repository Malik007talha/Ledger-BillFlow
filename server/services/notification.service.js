import { env } from '../config/environment.js';
import Business from '../models/Business.js';
import Customer from '../models/Customer.js';
import Plan from '../models/Plan.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { sendTemplate } from './email.service.js';
import { renderInvoicePdf } from './pdf.service.js';

const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export async function notifyInvoice(template, subject, invoice, { attachPdf = false } = {}) {
  const [business, customer] = await Promise.all([
    Business.findById(invoice.businessId).lean(),
    Customer.findById(invoice.customerId).lean(),
  ]);
  const attachments = attachPdf
    ? [{ filename: `${invoice.number}.pdf`, content: await renderInvoicePdf(invoice, business, customer) }]
    : undefined;
  return sendTemplate({
    template,
    subject: `${subject} – ${invoice.number}`,
    to: customer.email,
    businessId: business._id,
    customerId: customer._id,
    attachments,
    data: {
      name: customer.name,
      businessName: business.name,
      number: invoice.number,
      amount: formatCurrency(invoice.total, invoice.currency),
      dueDate: day(invoice.dueDate),
      link: `${env.clientUrl}/portal/invoices/${invoice._id}`,
    },
  });
}

export async function notifySubscription(template, subject, subscription, planName) {
  const [business, customer] = await Promise.all([
    Business.findById(subscription.businessId).lean(),
    Customer.findById(subscription.customerId).lean(),
  ]);
  return sendTemplate({
    template,
    subject,
    to: customer.email,
    businessId: business._id,
    customerId: customer._id,
    data: {
      name: customer.name,
      businessName: business.name,
      planName,
      periodEnd: day(subscription.currentPeriodEnd),
      link: `${env.clientUrl}/portal/subscriptions`,
    },
  });
}
export async function notifyPlanCreated(plan) {
  const [business, customers] = await Promise.all([
    Business.findById(plan.businessId).populate('ownerId', 'name').lean(),
    Customer.find({
      businessId: plan.businessId,
      archived: false,
      accountDisabled: { $ne: true },
    }).lean(),
  ]);

  if (!business || !customers.length) return [];

  const merchantName = business.ownerId?.name || business.name;

  return Promise.all(customers.map((customer) => sendTemplate({
    template: 'new-plan',
    subject: `New Plan Available: ${plan.name}`,
    to: customer.email,
    businessId: business._id,
    customerId: customer._id,
    data: {
      name: customer.name,
      businessName: business.name,
      merchantName,
      planName: plan.name,
      price: formatCurrency(plan.amount, plan.currency),
      interval: plan.interval,
      description: plan.description || 'A new subscription plan is available.',
      link: `${env.clientUrl}/portal/subscriptions`,
    },
  })));
}


export async function notifySubscriptionActivated(subscription, planName) {
  const [business, customer] = await Promise.all([
    Business.findById(subscription.businessId)
      .populate('ownerId', 'name')
      .lean(),
    Customer.findById(subscription.customerId).lean(),
  ]);

  if (
    !business ||
    !customer ||
    customer.archived ||
    customer.accountDisabled
  ) {
    return { status: 'skipped' };
  }

  return sendTemplate({
    template: 'subscription-activated',
    subject: 'Your Subscription Is Now Active',
    to: customer.email,
    businessId: business._id,
    customerId: customer._id,
    data: {
      name: customer.name,
      businessName: business.name,
      merchantName: business.ownerId?.name || business.name,
      planName,
      price: formatCurrency(subscription.amount, subscription.currency),
      interval: subscription.interval,
      periodEnd: day(subscription.currentPeriodEnd),
      link: `${env.clientUrl}/portal/subscriptions`,
    },
  });
}

export async function notifySubscriptionExpiry(subscription, daysRemaining) {
  const [business, customer, plan] = await Promise.all([
    Business.findById(subscription.businessId).populate('ownerId', 'name').lean(),
    Customer.findById(subscription.customerId).lean(),
    Plan.findById(subscription.planId).lean(),
  ]);

  if (!business || !customer || !plan) {
    return { status: 'skipped' };
  }

  if (customer.archived || customer.accountDisabled) {
    return { status: 'skipped' };
  }

  return sendTemplate({
    template: 'subscription-expiry-reminder',
    subject: `Your ${plan.name} subscription expires in ${daysRemaining} days`,
    to: customer.email,
    businessId: business._id,
    customerId: customer._id,
    data: {
      name: customer.name,
      businessName: business.name,
      merchantName: business.ownerId?.name || business.name,
      planName: plan.name,
      daysRemaining: String(daysRemaining),
      expiryDate: day(subscription.currentPeriodEnd),
      price: formatCurrency(subscription.amount, subscription.currency),
      link: `${env.clientUrl}/portal/subscriptions`,
    },
  });
}