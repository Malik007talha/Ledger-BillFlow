import mongoose from 'mongoose';
import { CURRENCIES } from '../utils/formatCurrency.js';

const schema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  email: String,
  phone: String,
  address: String,
  taxId: String,
  currency: { type: String, enum: CURRENCIES, default: 'USD' },
}, { timestamps: true });

export default mongoose.model('Business', schema);
