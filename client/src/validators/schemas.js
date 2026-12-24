import { z } from 'zod';

const required = z.string().trim().min(1, 'Required');
const email = z.string().trim().email('Enter a valid email');
const password = z.string().min(8, 'Use at least 8 characters').max(72);
const number = (min, max) => z.coerce.number({ invalid_type_error: 'Enter a number' }).min(min).max(max);
const whole = (min, max) => number(min, max).int('Whole numbers only');
const dayList = z.string().regex(/^\s*(\d{1,2}(\s*,\s*\d{1,2}){0,5})?\s*$/, 'Comma-separated days, up to 6');

export const loginSchema = z.object({ email, password: required });
export const registerSchema = z.object({ name: required, businessName: required, email, password, currency: required });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ['confirm'], message: 'Passwords do not match' });
export const passwordSchema = z.object({ currentPassword: required, newPassword: password });
export const profileSchema = z.object({ name: required });

export const customerSchema = z.object({
  name: required,
  email,
  phone: z.string(),
  company: z.string(),
  taxId: z.string(),
  address: z.object({ line1: z.string(), city: z.string(), state: z.string(), postalCode: z.string(), country: z.string() }),
});
export const customerCreateSchema = customerSchema.extend({
  password,
  confirmPassword: z.string().min(1, 'Confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match',
});

export const planSchema = z.object({
  name: required,
  description: z.string(),
  price: number(0.01, 999999),
  interval: required,
  trialDays: whole(0, 365),
  status: z.enum(['active', 'inactive']),
});
export const subscriptionSchema = z.object({
  customerId: z.string().min(1, 'Choose a customer'),
  planId: z.string().min(1, 'Choose a plan'),
  startDate: z.string(),
  discount: number(0, 100),
  totalCycles: z.union([z.literal(''), whole(1, 1000)]),
});
export const invoiceSchema = z.object({
  customerId: z.string().min(1, 'Choose a customer'),
  discount: number(0, 100),
  description: required,
  quantity: whole(1, 10000),
  price: number(0.01, 999999),
});
export const businessSchema = z.object({
  name: required, email: z.union([z.literal(''), email]), phone: z.string(), address: z.string(), taxId: z.string(), currency: required,
});
export const settingsSchema = z.object({
  taxRate: number(0, 100),
  invoicePrefix: z.string().regex(/^[A-Z0-9]{1,8}$/, '1-8 capital letters or digits'),
  invoiceDueDays: whole(0, 90),
  emailInvoices: z.boolean(),
  autoCharge: z.boolean(),
  retryDays: dayList,
  reminderDays: dayList,
  finalActionAfterDays: whole(1, 180),
  finalAction: required,
  customerCancellation: required,
});
