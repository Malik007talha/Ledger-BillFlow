import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { portalService } from '../../services/customer.service';
import { useFetch } from '../../hooks/useFetch';
import { useAction } from '../../hooks/useAction';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import InvoicePreview from '../../components/invoices/InvoicePreview';
import StripeCheckout from '../../components/payments/StripeCheckout';

export default function PortalInvoice() {
  const { id } = useParams();
  const { data, error, reload } = useFetch(() => portalService.invoice(id), [id]);
  const [checkout, setCheckout] = useState(null);
  const [saveCard, setSaveCard] = useState(false);
  const { busy, run } = useAction();
  if (!data) return <Loader error={error} onRetry={reload} />;
  const { invoice } = data;
  const key = data.stripePublishableKey || import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
  const payable = ['pending', 'overdue', 'failed'].includes(invoice.status);
  return (
    <>
      <PageHeader title="Invoice">
        <Button variant="secondary" busy={busy} onClick={() => run(() => portalService.pdf(id, `${invoice.number}.pdf`))}>Download PDF</Button>
      </PageHeader>
      <InvoicePreview invoice={invoice} from={invoice.businessId?.name} />
      {payable && (
        <div className="card mt-4 max-w-lg p-5">
          {!key ? <p className="muted">Online payment is not set up. Contact {invoice.businessId?.name} to pay.</p> : checkout ? (
            <StripeCheckout publishableKey={key} invoiceId={id} {...checkout} onDone={async () => { setCheckout(null); await reload(); }} />
          ) : (
            <div className="space-y-3">
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-1" checked={saveCard} onChange={(e) => setSaveCard(e.target.checked)} />
                Save this card and allow {invoice.businessId?.name} to charge it for future invoices. You can remove it in account settings.
              </label>
              <Button busy={busy} onClick={() => run(() => portalService.pay(id, saveCard), null, (r) => setCheckout(r.data))}>Pay invoice</Button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
