export const APP_NAME = import.meta.env.VITE_APP_NAME || 'Ledger BillFlow';
export const CURRENCIES = ['USD', 'EUR', 'GBP', 'PKR', 'AED', 'SAR', 'CAD', 'AUD', 'INR', 'JPY'];
export const INTERVALS = ['weekly', 'monthly', 'quarterly', 'yearly'];
export const INVOICE_STATUSES = ['draft', 'pending', 'paid', 'overdue', 'failed', 'cancelled'];
export const SUBSCRIPTION_STATUSES = ['trialing', 'active', 'past_due', 'suspended', 'cancelled', 'expired'];
export const PAYMENT_STATUSES = ['pending', 'succeeded', 'failed'];
