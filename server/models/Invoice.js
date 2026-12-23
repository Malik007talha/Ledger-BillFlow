import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

export const INVOICE_STATUSES = ['draft', 'pending', 'paid', 'overdue', 'failed', 'cancelled'];
export const OPEN_STATUSES = ['pending', 'overdue', 'failed'];

const schema = new mongoose.Schema({
  businessId: { type: ObjectId, ref: 'Business', required: true },
  customerId: { type: ObjectId, ref: 'Customer', required: true, index: true },
  subscriptionId: { type: ObjectId, ref: 'Subscription' },
  number: { type: String, required: true },
  status: { type: String, enum: INVOICE_STATUSES, default: 'pending' },
  currency: { type: String, required: true },
  lineItems: [{ _id: false, description: String, quantity: Number, unitAmount: Number, amount: Number }],
  subtotal: Number,
  discount: Number,
  tax: Number,
  total: { type: Number, required: true, min: 0 },
  periodStart: Date,
  periodEnd: Date,
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  paidAt: Date,
  emailedAt: Date,
  autoChargeAt: Date,
  attemptCount: { type: Number, default: 0 },
  retryCount: { type: Number, default: 0 },
  nextRetryAt: Date,
  dunningStartedAt: Date,
  finalActionAt: Date,
}, { timestamps: true });

schema.index({ businessId: 1, number: 1 }, { unique: true });
// One invoice per subscription per billing period, however often the job runs.
schema.index({ subscriptionId: 1, periodStart: 1 }, {
  unique: true,
  partialFilterExpression: { subscriptionId: { $exists: true } },
});
schema.index({ businessId: 1, status: 1, createdAt: -1 });
schema.index({ status: 1, dueDate: 1 });
schema.index({ nextRetryAt: 1 });

export default mongoose.model('Invoice', schema);
