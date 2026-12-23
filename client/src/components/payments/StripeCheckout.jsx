import { useMemo, useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { portalService } from '../../services/customer.service';
import { useNotify } from '../../hooks/useNotify';
import { useTheme } from '../../hooks/useTheme';
import Button from '../common/Button';

function Form({ invoiceId, paymentIntentId, onDone }) {
  const stripe = useStripe();
  const elements = useElements();
  const notify = useNotify();
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await stripe.confirmPayment({
        elements, redirect: 'if_required', confirmParams: { return_url: window.location.href },
      });
      // The server asks Stripe for the real status, including after a decline.
      const { data } = await portalService.confirm(invoiceId, paymentIntentId);
      if (data.status === 'succeeded') notify('Payment received');
      else if (data.status === 'processing') notify('Payment is processing');
      else notify(error?.message || data.failureReason || 'Payment not completed', 'error');
      await onDone();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <PaymentElement />
      <Button type="submit" busy={busy} disabled={!stripe}>Pay now</Button>
    </form>
  );
}

export default function StripeCheckout({ publishableKey, clientSecret, ...props }) {
  const { theme } = useTheme();
  const stripePromise = useMemo(() => loadStripe(publishableKey), [publishableKey]);
  return (
    <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: theme === 'dark' ? 'night' : 'stripe' } }}>
      <Form {...props} />
    </Elements>
  );
}
