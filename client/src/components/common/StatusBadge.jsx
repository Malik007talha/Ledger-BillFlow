const green = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
const amber = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
const red = 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300';
const grey = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
const tones = {
  active: green, paid: green, succeeded: green, sent: green,
  pending: amber, trialing: amber, scheduled: amber, processing: amber, sending: amber, past_due: amber,
  overdue: red, failed: red, suspended: red, review: red,
};

export default function StatusBadge({ status }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium capitalize ${tones[status] || grey}`}>{status?.replace('_', ' ')}</span>;
}
