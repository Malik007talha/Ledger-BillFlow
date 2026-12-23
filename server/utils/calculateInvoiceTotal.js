// Rates are basis points (1700 = 17%). Discount is applied before tax.
const applyBps = (amount, bps) => Math.round((amount * bps) / 10_000);

export function calculateInvoiceTotal(lineItems, { discountBps = 0, taxBps = 0 } = {}) {
  const items = lineItems.map((item) => ({
    description: item.description,
    quantity: item.quantity,
    unitAmount: item.unitAmount,
    amount: item.quantity * item.unitAmount,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const discount = applyBps(subtotal, discountBps);
  const tax = applyBps(subtotal - discount, taxBps);
  return { lineItems: items, subtotal, discount, tax, total: subtotal - discount + tax };
}
