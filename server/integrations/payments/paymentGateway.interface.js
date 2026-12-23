/**
 * Contract for payment providers. Results use one shape:
 * { ref, status: 'succeeded' | 'processing' | 'failed' | 'open' | 'cancelled',
 *   amount, currency, clientSecret?, failureReason?, invoiceId?, paymentMethodId? }
 * A provider must only report 'succeeded' after verifying it with its own API.
 */
export class PaymentGateway {
  get name() { throw new Error('Not implemented'); }
  isConfigured() { return false; }
  async createCheckout() { throw new Error('Not implemented'); }
  async chargeSaved() { throw new Error('Not implemented'); }
  async retrieve() { throw new Error('Not implemented'); }
  async cancel() { throw new Error('Not implemented'); }
  parseWebhook() { throw new Error('Not implemented'); }
}
