import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, select: false },
  role: { type: String, enum: ['merchant', 'customer'], required: true },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business' },
  tokenVersion: { type: Number, default: 0 },
  resetTokenHash: { type: String, select: false },
  resetTokenExpires: { type: Date, select: false },
}, { timestamps: true });

schema.pre('save', async function hashPassword() {
  if (this.isModified('password') && this.password) this.password = await bcrypt.hash(this.password, 12);
});

schema.methods.comparePassword = function comparePassword(candidate) {
  return this.password ? bcrypt.compare(candidate, this.password) : Promise.resolve(false);
};

export default mongoose.model('User', schema);
