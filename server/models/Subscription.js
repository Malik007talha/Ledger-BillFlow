import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

export const LIVE_STATUSES = ['trialing', 'active', 'past_due', 'suspended'];

const schema = new mongoose.Schema({
  businessId: { type: ObjectId, ref: 'Business', required: true },
  customerId: { type: ObjectId, ref: 'Customer', required: true, index: true },
  planId: { type: ObjectId, ref: 'Plan', required: true, index: true },
  status: { type: String, enum: [...LIVE_STATUSES, 'cancelled', 'expired'], default: 'active' },
  // Price is copied from the plan so later plan edits do not change existing subscribers.
  amount: { type: Number, required: true },
  currency: { type: String, required: true },
  interval: { type: String, required: true },
  discountBps: { type: Number, default: 0 },
  startDate: { type: Date, required: true },
  billingAnchor: { type: Date, required: true },
  periodIndex: { type: Number, default: 0 },
  currentPeriodStart: Date,
  currentPeriodEnd: Date,
  nextBillingDate: Date,
  totalCycles: Number,
  cancelAtPeriodEnd: { type: Boolean, default: false },
  endedAt: Date,

  // Email notification tracking
  activationEmailSentAt: { type: Date, default: null },
  expiryReminder7DayFor: { type: Date, default: null },
  expiryReminder1DayFor: { type: Date, default: null },
}, { timestamps: true });

schema.index({ businessId: 1, status: 1 });
schema.index({ status: 1, nextBillingDate: 1 });

export default mongoose.model('Subscription', schema);
