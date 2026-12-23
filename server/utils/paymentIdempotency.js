// The same invoice + attempt always yields the same key, so Stripe never charges it twice.
export const chargeKey = (invoiceId, attempt) => `invoice_${invoiceId}_attempt_${attempt}`;
export const intentKey = (invoiceId, sequence, amount) => `checkout_${invoiceId}_${sequence}_${amount}`;
