import { stripe } from '../../config/stripe.js';
import { env } from '../../config/environment.js';
import { ApiError } from '../../utils/apiResponse.js';
import { PaymentGateway } from './paymentGateway.interface.js';

export function normalizeIntent(pi) {
  let status = 'open';
  if (pi.status === 'succeeded') status = 'succeeded';
  else if (pi.status === 'processing') status = 'processing';
  else if (pi.status === 'canceled') status = 'cancelled';
  else if (pi.last_payment_error) status = 'failed';
  return {
    ref: pi.id,
    status,
    amount: pi.amount,
    currency: pi.currency.toUpperCase(),
    clientSecret: pi.client_secret,
    failureReason: pi.last_payment_error?.message,
    invoiceId: pi.metadata?.invoiceId,
    paymentMethodId: typeof pi.payment_method === 'string' ? pi.payment_method : pi.payment_method?.id,
    saveMethod: pi.setup_future_usage === 'off_session',
  };
}

export class StripeGateway extends PaymentGateway {
  get name() { return 'stripe'; }

  isConfigured() { return Boolean(stripe); }

  client() {
    if (!stripe) throw new ApiError(503, 'Stripe is not configured. Set STRIPE_SECRET_KEY on the server.');
    return stripe;
  }

  async ensureCustomer(customer) {
    if (customer.stripeCustomerId) return customer.stripeCustomerId;
    const created = await this.client().customers.create(
      { email: customer.email, name: customer.name, metadata: { customerId: String(customer._id) } },
      { idempotencyKey: `customer_${customer._id}` },
    );
    customer.stripeCustomerId = created.id;
    await customer.save();
    return created.id;
  }

  async createCheckout({ invoice, customer, saveMethod, idempotencyKey }) {
    const pi = await this.client().paymentIntents.create({
      amount: invoice.total,
      currency: invoice.currency.toLowerCase(),
      customer: await this.ensureCustomer(customer),
      payment_method_types: ['card'],
      ...(saveMethod && { setup_future_usage: 'off_session' }),
      description: `Invoice ${invoice.number}`,
      metadata: { invoiceId: String(invoice._id) },
    }, { idempotencyKey });
    return normalizeIntent(pi);
  }

  async chargeSaved({ invoice, customer, idempotencyKey }) {
    try {
      const pi = await this.client().paymentIntents.create({
        amount: invoice.total,
        currency: invoice.currency.toLowerCase(),
        customer: customer.stripeCustomerId,
        payment_method: customer.stripePaymentMethodId,
        payment_method_types: ['card'],
        off_session: true,
        confirm: true,
        description: `Invoice ${invoice.number}`,
        metadata: { invoiceId: String(invoice._id) },
      }, { idempotencyKey });
      const result = normalizeIntent(pi);
      // An off-session charge that needs customer action cannot complete on its own.
      if (result.status === 'open') { result.status = 'failed'; result.failureReason = 'Customer authentication required'; }
      return result;
    } catch (err) {
      // A decline is a normal outcome. Network and API errors are rethrown (outcome unknown).
      if (err.type !== 'StripeCardError') throw err;
      const pi = err.payment_intent;
      return { ref: pi?.id, status: 'failed', failureReason: err.message, amount: invoice.total, currency: invoice.currency };
    }
  }

  async retrieve(ref) { return normalizeIntent(await this.client().paymentIntents.retrieve(ref)); }

  async cancel(ref) { await this.client().paymentIntents.cancel(ref); }

  parseWebhook(rawBody, signature) {
    if (!env.stripe.webhookSecret) throw new ApiError(503, 'STRIPE_WEBHOOK_SECRET is not set');
    try {
      return this.client().webhooks.constructEvent(rawBody, signature, env.stripe.webhookSecret);
    } catch {
      throw new ApiError(400, 'Invalid webhook signature');
    }
  }
}
