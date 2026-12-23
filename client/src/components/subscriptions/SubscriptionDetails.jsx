import { useState } from 'react';
import { Link } from 'react-router-dom';
import { subscriptionService } from '../../services/subscription.service';
import { useAction } from '../../hooks/useAction';
import { money, date } from '../../utils/format';
import PageHeader from '../common/PageHeader';
import Details from '../common/Details';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import ConfirmDialog from '../common/ConfirmDialog';
import InvoiceTable from '../invoices/InvoiceTable';

export default function SubscriptionDetails({ subscription: s, invoices, reload }) {
  const [atPeriodEnd, setAtPeriodEnd] = useState(null);
  const { busy, run } = useAction();
  const done = async () => { setAtPeriodEnd(null); await reload(); };
  const live = !['cancelled', 'expired'].includes(s.status);
  return (
    <>
      <PageHeader title={`${s.customerId?.name} · ${s.planId?.name}`}>
        {live && s.cancelAtPeriodEnd && <Button onClick={() => run(() => subscriptionService.resume(s._id), 'Cancellation withdrawn', done)}>Resume</Button>}
        {live && !s.cancelAtPeriodEnd && <Button variant="secondary" onClick={() => setAtPeriodEnd(true)}>Cancel at period end</Button>}
        {live && <Button variant="danger" onClick={() => setAtPeriodEnd(false)}>Cancel now</Button>}
      </PageHeader>
      <Details items={[
        ['Status', <StatusBadge status={s.status} />],
        ['Price', `${money(s.amount, s.currency)} / ${s.interval}`],
        ['Discount', `${s.discountBps / 100}%`],
        ['Customer', <Link className="link" to={`/app/customers/${s.customerId?._id}`}>{s.customerId?.email}</Link>],
        ['Started', date(s.startDate)],
        ['Current period', `${date(s.currentPeriodStart)} – ${date(s.currentPeriodEnd)}`],
        ['Next billing', s.cancelAtPeriodEnd ? 'Cancels at period end' : date(s.nextBillingDate)],
        ['Cycles billed', `${s.periodIndex}${s.totalCycles ? ` of ${s.totalCycles}` : ''}`],
        s.endedAt && ['Ended', date(s.endedAt)],
      ]} />
      <h2 className="mb-2 mt-6 text-sm font-semibold">Invoices</h2>
      <InvoiceTable rows={invoices} />
      {atPeriodEnd !== null && (
        <ConfirmDialog title="Cancel subscription?" confirmLabel="Cancel subscription" busy={busy}
          message={atPeriodEnd ? `It remains active until ${date(s.currentPeriodEnd)}.` : 'It ends immediately. Existing invoices are unchanged.'}
          onConfirm={() => run(() => subscriptionService.cancel(s._id, atPeriodEnd), 'Cancellation recorded', done)} onClose={() => setAtPeriodEnd(null)} />
      )}
    </>
  );
}
