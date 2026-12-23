import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema({
  businessId: { type: ObjectId, ref: 'Business' },
  customerId: { type: ObjectId, ref: 'Customer' },
  to: { type: String, required: true },
  subject: { type: String, required: true },
  template: String,
  status: { type: String, enum: ['sent', 'failed', 'skipped'], required: true },
  error: String,
}, { timestamps: true });

schema.index({ businessId: 1, createdAt: -1 });

export default mongoose.model('Notification', schema);
