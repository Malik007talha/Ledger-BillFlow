import mongoose from 'mongoose';
import { env } from './environment.js';

export async function connectDatabase() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri);
  // Billing safety depends on unique indexes, so wait for them before serving.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}
