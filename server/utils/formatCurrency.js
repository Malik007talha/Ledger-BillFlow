// All amounts are integers in the currency's minor unit (cents, paisa...).
export const CURRENCY_DECIMALS = {
  USD: 2, EUR: 2, GBP: 2, PKR: 2, AED: 2, SAR: 2, CAD: 2, AUD: 2, INR: 2, JPY: 0,
};

export const CURRENCIES = Object.keys(CURRENCY_DECIMALS);

export function formatCurrency(minor, currency = 'USD') {
  const decimals = CURRENCY_DECIMALS[currency] ?? 2;
  const value = (minor || 0) / 10 ** decimals;
  return `${currency} ${value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}
