import mongoose from 'mongoose';

export default mongoose.model('JobLock', new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  lockedUntil: { type: Date, required: true },
  owner: String,
}));
