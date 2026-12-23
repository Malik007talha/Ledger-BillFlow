const DECIMALS = { JPY: 0 };
export const decimalsOf = (currency) => DECIMALS[currency] ?? 2;

export function money(minor, currency = 'USD') {
  const d = decimalsOf(currency);
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency, minimumFractionDigits: d, maximumFractionDigits: d,
  }).format((minor || 0) / 10 ** d);
}

export const toMinor = (value, currency) => Math.round(Number(value) * 10 ** decimalsOf(currency));
export const toMajor = (minor, currency) => (minor || 0) / 10 ** decimalsOf(currency);
export const date = (v) => (v
  ? new Date(v).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })
  : '—');
