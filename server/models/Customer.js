import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema({
  businessId: { type: ObjectId, ref: 'Business', required: true },
  userId: { type: ObjectId, ref: 'User', index: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: String,
  company: String,
  taxId: String,
  address: { line1: String, city: String, state: String, postalCode: String, country: String },
  stripeCustomerId: String,
  stripePaymentMethodId: String,
  archived: { type: Boolean, default: false },
  accountDisabled: {
    type: Boolean,
    default: false,
  },
  accountDisabledAt: {
    type: Date,
    default: null,
  },
}, { timestamps: true });

schema.index({ businessId: 1, email: 1 }, { unique: true });
schema.index({ businessId: 1, createdAt: -1 });

export default mongoose.model('Customer', schema);
