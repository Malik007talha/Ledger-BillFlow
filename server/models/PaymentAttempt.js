import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema({
  businessId: { type: ObjectId, ref: 'Business', required: true },
  invoiceId: { type: ObjectId, ref: 'Invoice', required: true },
  paymentId: { type: ObjectId, ref: 'Payment' },
  attemptNumber: { type: Number, required: true },
  trigger: { type: String, enum: ['auto', 'retry', 'manual'], required: true },
  status: { type: String, enum: ['processing', 'succeeded', 'failed', 'review'], default: 'processing' },
  failureReason: String,
  nextRetryAt: Date,
}, { timestamps: true });

schema.index({ invoiceId: 1, attemptNumber: 1 }, { unique: true });
schema.index({ businessId: 1, createdAt: -1 });

export default mongoose.model('PaymentAttempt', schema);
