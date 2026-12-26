import cron from 'node-cron';
import { randomUUID } from 'node:crypto';
import JobLock from '../models/JobLock.js';
import { env } from '../config/environment.js';
import renewal from './subscription-renewal.job.js';
import invoices from './invoice-generation.job.js';
import billing from './billing.job.js';
import overdue from './overdue-invoice.job.js';
import retry from './payment-retry.job.js';
import reminders from './dunning-reminder.job.js';
import expiryReminders from './subscription-expiry-reminder.job.js';

const owner = randomUUID();
export const jobs = [renewal, invoices, billing, overdue, retry, reminders, expiryReminders];

/** Database lock so only one server instance runs a job at a time. */
export async function runLocked(job, ttlMs = 14 * 60_000) {
  const now = new Date();
  try {
    await JobLock.findOneAndUpdate(
      { name: job.name, lockedUntil: { $lte: now } },
      { lockedUntil: new Date(now.getTime() + ttlMs), owner },
      { upsert: true },
    );
  } catch (err) {
    if (err.code === 11000) return false;
    throw err;
  }
  try {
    await job.run();
  } catch (err) {
    console.error(`Job ${job.name} failed:`, err.message);
  } finally {
    await JobLock.updateOne({ name: job.name, owner }, { lockedUntil: new Date() });
  }
  return true;
}

export function startJobs() {
  jobs.forEach((job) => cron.schedule(
    job.schedule,
    () => runLocked(job).catch((err) => console.error(err.message)),
    { timezone: env.cronTimezone },
  ));
}
