import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true, unique: true },
  taxRateBps: { type: Number, default: 0, min: 0, max: 10000 },
  invoicePrefix: { type: String, default: 'INV' },
  invoiceDueDays: { type: Number, default: 7, min: 0, max: 90 },
  emailInvoices: { type: Boolean, default: true },
  autoCharge: { type: Boolean, default: true },
  retryDays: { type: [Number], default: [1, 3, 7] },
  reminderDays: { type: [Number], default: [0, 3, 7] },
  finalActionAfterDays: { type: Number, default: 14, min: 1, max: 180 },
  finalAction: { type: String, enum: ['suspend', 'cancel', 'none'], default: 'suspend' },
  customerCancellation: { type: String, enum: ['immediate', 'period_end', 'disabled'], default: 'period_end' },
}, { timestamps: true });

export default mongoose.model('BusinessSettings', schema);
