import mongoose from 'mongoose';
import { INTERVALS } from '../utils/calculateBillingDate.js';

const schema = new mongoose.Schema({
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  amount: { type: Number, required: true, min: 1, validate: Number.isInteger },
  currency: { type: String, required: true },
  interval: { type: String, enum: INTERVALS, required: true },
  trialDays: { type: Number, default: 0, min: 0, max: 365 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  archived: { type: Boolean, default: false },
}, { timestamps: true });

schema.index({ businessId: 1, archived: 1, createdAt: -1 });

export default mongoose.model('Plan', schema);
