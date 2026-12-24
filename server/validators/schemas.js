import { z } from 'zod';
import { CURRENCIES } from '../utils/formatCurrency.js';
import { INTERVALS } from '../utils/calculateBillingDate.js';

const text = (max = 200) => z.string().trim().max(max);
const required = (max = 200) => text(max).min(1, 'Required');
const email = z.string().trim().toLowerCase().email('Enter a valid email');
const password = z.string().min(8, 'Use at least 8 characters').max(72);
const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid selection');
const bps = z.number().int().min(0).max(10000);
const minor = z.number().int().min(1).max(99_999_999);
const days = z.array(z.number().int().min(0).max(90)).max(6)
  .transform((a) => [...new Set(a)].sort((x, y) => x - y));

export const register = z.object({ name: required(100), email, password, businessName: required(100), currency: z.enum(CURRENCIES) });
export const login = z.object({ email, password: z.string().min(1).max(200) });
export const forgot = z.object({ email });
export const reset = z.object({ token: z.string().length(64), password });
export const profile = z.object({ name: required(100) });
export const changePassword = z.object({ currentPassword: z.string().min(1), newPassword: password });

export const plan = z.object({
  name: required(100),
  description: text(1000).default(''),
  amount: minor,
  interval: z.enum(INTERVALS),
  trialDays: z.number().int().min(0).max(365).default(0),
  status: z.enum(['active', 'inactive']).default('active'),
});

const address = z.object({
  line1: text(), city: text(100), state: text(100), postalCode: text(20), country: text(100),
}).partial().default({});
export const customer = z.object({
  name: required(100), email, phone: text(30).default(''), company: text(100).default(''), taxId: text(50).default(''), address,
});
export const portalAccount = z.object({ name: required(100), phone: text(30), company: text(100), taxId: text(50), address });

export const subscription = z.object({
  customerId: id,
  planId: id,
  startDate: z.string().date().optional(),
  discountBps: bps.default(0),
  totalCycles: z.number().int().min(1).max(1000).optional(),
});
export const cancel = z.object({ atPeriodEnd: z.boolean().default(true) });

export const invoice = z.object({
  customerId: id,
  discountBps: bps.default(0),
  lineItems: z.array(z.object({ description: required(300), quantity: z.number().int().min(1).max(10000), unitAmount: minor })).min(1).max(50)
    .refine((items) => items.reduce((s, i) => s + i.quantity * i.unitAmount, 0) <= 99_999_999, 'Invoice total is too large'),
});

export const manualPayment = z.object({ note: required(300) });
export const business = z.object({
  name: required(100), email: email.or(z.literal('')), phone: text(30), address: text(300), taxId: text(50), currency: z.enum(CURRENCIES),
});
export const settings = z.object({
  taxRateBps: bps,
  invoicePrefix: z.string().regex(/^[A-Z0-9]{1,8}$/, 'Use 1-8 capital letters or digits'),
  invoiceDueDays: z.number().int().min(0).max(90),
  emailInvoices: z.boolean(),
  autoCharge: z.boolean(),
  retryDays: days,
  reminderDays: days,
  finalActionAfterDays: z.number().int().min(1).max(180),
  finalAction: z.enum(['suspend', 'cancel', 'none']),
  customerCancellation: z.enum(['immediate', 'period_end', 'disabled']),
});
export const checkout = z.object({ saveCard: z.boolean().default(false) });
export const confirm = z.object({ paymentIntentId: z.string().regex(/^pi_[A-Za-z0-9_]+$/) });

export const customerCreate = customer.extend({
  password,
  confirmPassword: z.string().min(1, 'Confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match',
});
