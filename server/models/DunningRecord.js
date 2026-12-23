import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema({
  businessId: { type: ObjectId, ref: 'Business', required: true },
  customerId: { type: ObjectId, ref: 'Customer', required: true },
  invoiceId: { type: ObjectId, ref: 'Invoice', required: true },
  stage: { type: Number, required: true },
  scheduledFor: { type: Date, required: true },
  status: { type: String, enum: ['scheduled', 'sending', 'sent', 'failed', 'skipped', 'cancelled'], default: 'scheduled' },
  sentAt: Date,
  error: String,
}, { timestamps: true });

schema.index({ invoiceId: 1, stage: 1 }, { unique: true });
schema.index({ status: 1, scheduledFor: 1 });
schema.index({ businessId: 1, scheduledFor: -1 });

export default mongoose.model('DunningRecord', schema);
