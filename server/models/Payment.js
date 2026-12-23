import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema({
  businessId: { type: ObjectId, ref: 'Business', required: true },
  customerId: { type: ObjectId, ref: 'Customer', required: true, index: true },
  invoiceId: { type: ObjectId, ref: 'Invoice', required: true, index: true },
  gateway: { type: String, enum: ['stripe', 'local', 'manual'], required: true },
  amount: { type: Number, required: true },
  refundedAmount: { type: Number, default: 0 },
  currency: { type: String, required: true },
  status: { type: String, enum: ['pending', 'succeeded', 'failed', 'cancelled'], default: 'pending' },
  transactionRef: String,
  failureReason: String,
  note: String,
  paidAt: Date,
}, { timestamps: true });

schema.index({ gateway: 1, transactionRef: 1 }, {
  unique: true,
  partialFilterExpression: { transactionRef: { $type: 'string' } },
});
schema.index({ businessId: 1, status: 1, createdAt: -1 });

export default mongoose.model('Payment', schema);
