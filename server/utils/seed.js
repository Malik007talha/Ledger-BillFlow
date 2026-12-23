/**
 * Demo data for local testing. It creates its own merchant and never deletes
 * existing records. Payments here are recorded as "manual", not as gateway charges.
 */
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { env, assertEnv } from '../config/environment.js';
import { connectDatabase } from '../config/database.js';
import User from '../models/User.js';
import Business from '../models/Business.js';
import BusinessSettings from '../models/BusinessSettings.js';
import Customer from '../models/Customer.js';
import Plan from '../models/Plan.js';
import Subscription from '../models/Subscription.js';
import Payment from '../models/Payment.js';
import { createInvoice } from '../services/invoice.service.js';
import { addDays, calculateBillingDate, startOfUtcDay } from './calculateBillingDate.js';

async function seed() {
  if (env.isProd) throw new Error('Refusing to seed a production environment');
  assertEnv();
  await connectDatabase();
  const email = 'admin@gmail.com';
  if (await User.exists({ email })) throw new Error('Demo data already exists');
  const password = process.env.SEED_PASSWORD || crypto.randomBytes(9).toString('base64url');

  const user = await User.create({ name: 'Demo Merchant', email, password, role: 'merchant' });
  const business = await Business.create({ ownerId: user._id, name: 'Demo Studio', email, currency: 'USD' });
  user.businessId = business._id;
  await user.save();
  await BusinessSettings.create({ businessId: business._id });
  const businessId = business._id;

  const plans = await Plan.create([
    { businessId, name: 'Starter', amount: 1900, currency: 'USD', interval: 'monthly' },
    { businessId, name: 'Growth', amount: 4900, currency: 'USD', interval: 'monthly', trialDays: 14 },
    { businessId, name: 'Annual', amount: 49000, currency: 'USD', interval: 'yearly' },
  ]);

  const portalUser = await User.create({ name: 'Ayesha Khan', email: 'demo.customer@example.com', password, role: 'customer' });
  const names = ['Ayesha Khan', 'Bilal Ahmed', 'Carla Gomez', 'Daniel Osei', 'Emi Tanaka', 'Farah Malik'];
  const today = startOfUtcDay();

  for (const [i, name] of names.entries()) {
    const createdAt = addDays(today, -30 * (6 - i));
    const customer = await Customer.create({
      businessId, name, createdAt,
      email: i === 0 ? portalUser.email : `customer${i}@example.com`,
      userId: i === 0 ? portalUser._id : undefined,
    });
    const plan = plans[i % 2 ? 0 : 2];
    const anchor = createdAt;
    let periods = 0;
    while (calculateBillingDate(anchor, plan.interval, periods) <= today) periods += 1;
    const sub = await Subscription.create({
      businessId, customerId: customer._id, planId: plan._id, amount: plan.amount, currency: 'USD',
      interval: plan.interval, startDate: anchor, billingAnchor: anchor, periodIndex: periods, createdAt,
      currentPeriodStart: calculateBillingDate(anchor, plan.interval, periods - 1),
      currentPeriodEnd: calculateBillingDate(anchor, plan.interval, periods),
      nextBillingDate: calculateBillingDate(anchor, plan.interval, periods),
    });
    for (let n = 0; n < periods; n += 1) {
      const periodStart = calculateBillingDate(anchor, plan.interval, n);
      const unpaid = i < 2 && n === periods - 1;
      const invoice = await createInvoice({
        businessId, customerId: customer._id, subscriptionId: sub._id, periodStart,
        periodEnd: calculateBillingDate(anchor, plan.interval, n + 1),
        lineItems: [{ description: `${plan.name} (${plan.interval})`, quantity: 1, unitAmount: plan.amount }],
      });
      invoice.issueDate = periodStart;
      invoice.dueDate = addDays(periodStart, 7);
      invoice.autoChargeAt = undefined;
      if (!unpaid) {
        invoice.status = 'paid';
        invoice.paidAt = periodStart;
        await Payment.create({
          businessId, customerId: customer._id, invoiceId: invoice._id, gateway: 'manual', currency: 'USD',
          amount: invoice.total, status: 'succeeded', paidAt: periodStart, note: 'Seed data', createdAt: periodStart,
        });
      }
      await invoice.save();
    }
  }

  console.log(`Seeded.\n  Merchant: ${email}\n  Customer: ${portalUser.email}\n  Password: ${password}`);
}

seed()
  .catch((err) => { console.error(err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
