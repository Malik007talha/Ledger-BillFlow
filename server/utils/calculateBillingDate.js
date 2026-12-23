export const INTERVALS = ['weekly', 'monthly', 'quarterly', 'yearly'];
const MONTHS = { monthly: 1, quarterly: 3, yearly: 12 };

export function startOfUtcDay(date = new Date()) {
  const d = new Date(date);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export function addDays(date, days) {
  return new Date(new Date(date).getTime() + days * 86_400_000);
}

/**
 * Date of the n-th period boundary, always computed from the anchor so that
 * month-end dates do not drift (31 Jan -> 28 Feb -> 31 Mar).
 */
export function calculateBillingDate(anchor, interval, n) {
  const a = new Date(anchor);
  if (interval === 'weekly') return addDays(a, 7 * n);
  const step = MONTHS[interval];
  if (!step) throw new Error(`Unknown billing interval: ${interval}`);
  const month = a.getUTCMonth() + step * n;
  const lastDay = new Date(Date.UTC(a.getUTCFullYear(), month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(a.getUTCFullYear(), month, Math.min(a.getUTCDate(), lastDay)));
}
