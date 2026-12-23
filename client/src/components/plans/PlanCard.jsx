import { Link } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import { money } from '../../utils/format';

export default function PlanCard({ plan, onArchive }) {
  return (
    <article className="card flex flex-col p-5">
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold">{plan.name}</h2>
        <StatusBadge status={plan.status} />
      </div>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{money(plan.amount, plan.currency)}</p>
      <p className="muted">per {plan.interval.replace('ly', '')}{plan.trialDays ? ` · ${plan.trialDays}-day trial` : ''}</p>
      <p className="muted mt-3 flex-1">{plan.description}</p>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span>{plan.subscribers} subscribers</span>
        <span className="flex gap-3">
          <Link className="link" to={`/app/plans/${plan._id}/edit`}>Edit</Link>
          <button type="button" className="text-red-600 hover:underline" onClick={() => onArchive(plan)}>Archive</button>
        </span>
      </div>
    </article>
  );
}
