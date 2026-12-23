import Counter from '../models/Counter.js';

export async function generateInvoiceNumber(businessId, prefix = 'INV') {
  const counter = await Counter.findOneAndUpdate(
    { key: `invoice:${businessId}` },
    { $inc: { value: 1 } },
    { new: true, upsert: true },
  );
  return `${prefix}-${String(counter.value).padStart(6, '0')}`;
}
