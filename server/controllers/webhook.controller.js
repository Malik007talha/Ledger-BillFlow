import Payment from '../models/Payment.js';
import { getGateway } from '../integrations/payments/paymentFactory.js';
import { normalizeIntent } from '../integrations/payments/stripe.gateway.js';
import { applyResult } from '../services/payment.service.js';

export async function stripeWebhook(req, res) {
  const event = getGateway('stripe').parseWebhook(req.body, req.get('stripe-signature'));
  const object = event.data.object;
  if (['payment_intent.succeeded', 'payment_intent.payment_failed', 'payment_intent.processing'].includes(event.type)) {
    await applyResult(normalizeIntent(object));
  } else if (event.type === 'charge.refunded') {
    await Payment.updateOne(
      { gateway: 'stripe', transactionRef: object.payment_intent }, { refundedAmount: object.amount_refunded },
    );
  }
  res.json({ received: true });
}
