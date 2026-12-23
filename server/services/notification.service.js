import { env } from '../config/environment.js';
import Business from '../models/Business.js';
import Customer from '../models/Customer.js';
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
