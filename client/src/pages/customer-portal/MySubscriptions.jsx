import { useState } from 'react';
import { portalService } from '../../services/customer.service';
import { useFetch } from '../../hooks/useFetch';
import { useAction } from '../../hooks/useAction';
import { money, date } from '../../utils/format';
import PageHeader from '../../components/common/PageHeader';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function MySubscriptions() {
  const { data, error, reload } = useFetch(() => portalService.subscriptions());
  const [target, setTarget] = useState(null);
  const { busy, run } = useAction();
  if (!data) return <Loader error={error} onRetry={reload} />;
  const after = async () => { setTarget(null); await reload(); };
  return (
    <>
      <PageHeader title="My subscriptions" />
      {!data.length && <p className="card muted p-8 text-center">You have no subscriptions.</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {data.map((s) => {
          const live = !['cancelled', 'expired'].includes(s.status);
          return (
            <article key={s._id} className="card p-5">
              <div className="flex justify-between gap-2"><h2 className="font-semibold">{s.planId?.name}</h2><StatusBadge status={s.status} /></div>
              <p className="muted">{s.businessId?.name}</p>
              <p className="mt-2 text-lg font-semibold">{money(s.amount, s.currency)} <span className="muted">/ {s.interval}</span></p>
              <p className="muted">{s.cancelAtPeriodEnd && live ? `Ends on ${date(s.currentPeriodEnd)}` : live ? `Next billing ${date(s.nextBillingDate)}` : `Ended ${date(s.endedAt)}`}</p>
              <div className="mt-3">
                {live && s.cancelAtPeriodEnd && <Button variant="secondary" busy={busy} onClick={() => run(() => portalService.resume(s._id), 'Cancellation withdrawn', after)}>Keep subscription</Button>}
                {live && !s.cancelAtPeriodEnd && s.cancellationPolicy !== 'disabled' && <Button variant="secondary" onClick={() => setTarget(s)}>Cancel subscription</Button>}
                {live && s.cancellationPolicy === 'disabled' && <p className="muted">Contact the business to cancel.</p>}
              </div>
            </article>
          );
        })}
      </div>
      {target && <ConfirmDialog title="Cancel subscription?" confirmLabel="Cancel subscription" busy={busy}
        message={target.cancellationPolicy === 'period_end' ? `It stays active until ${date(target.currentPeriodEnd)}.` : 'It ends immediately.'}
        onConfirm={() => run(() => portalService.cancel(target._id), 'Cancellation recorded', after)} onClose={() => setTarget(null)} />}
    </>
  );
}
