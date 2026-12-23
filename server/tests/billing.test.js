import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateBillingDate } from '../utils/calculateBillingDate.js';
import { calculateInvoiceTotal } from '../utils/calculateInvoiceTotal.js';
import { calculateMRR } from '../utils/calculateMRR.js';
import { calculateChurn } from '../utils/calculateChurn.js';
import { formatCurrency } from '../utils/formatCurrency.js';

const day = (d) => d.toISOString().slice(0, 10);

test('month-end anchors clamp and do not drift', () => {
  const anchor = new Date('2027-01-31T00:00:00Z');
  assert.equal(day(calculateBillingDate(anchor, 'monthly', 1)), '2027-02-28');
  assert.equal(day(calculateBillingDate(anchor, 'monthly', 2)), '2027-03-31');
  assert.equal(day(calculateBillingDate(anchor, 'quarterly', 1)), '2027-04-30');
});

test('leap day yearly and weekly periods', () => {
  const leap = new Date('2028-02-29T00:00:00Z');
  assert.equal(day(calculateBillingDate(leap, 'yearly', 1)), '2029-02-28');
  assert.equal(day(calculateBillingDate(leap, 'yearly', 4)), '2032-02-29');
  assert.equal(day(calculateBillingDate(leap, 'weekly', 2)), '2028-03-14');
});

test('unknown interval is rejected', () => {
  assert.throws(() => calculateBillingDate(new Date(), 'daily', 1));
});

test('discount applies before tax, in whole minor units', () => {
  const totals = calculateInvoiceTotal([{ description: 'x', quantity: 3, unitAmount: 999 }], { discountBps: 1000, taxBps: 1700 });
  assert.deepEqual(
    [totals.subtotal, totals.discount, totals.tax, totals.total],
    [2997, 300, 458, 3155],
  );
});

test('MRR normalises every interval', () => {
  assert.equal(calculateMRR([
    { amount: 1200, interval: 'yearly' },
    { amount: 3000, interval: 'quarterly' },
    { amount: 2000, interval: 'monthly', discountBps: 5000 },
    { amount: 1200, interval: 'weekly' },
  ]), 100 + 1000 + 1000 + 5200);
});

test('churn and currency formatting', () => {
  assert.equal(calculateChurn(0, 0), 0);
  assert.equal(calculateChurn(30, 2), 6.7);
  assert.equal(formatCurrency(123456, 'USD'), 'USD 1,234.56');
  assert.equal(formatCurrency(500, 'JPY'), 'JPY 500');
});
