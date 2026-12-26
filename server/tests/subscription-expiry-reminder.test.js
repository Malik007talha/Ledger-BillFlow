import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  getExpiryReminderWindow,
  getDaysRemaining,
  isReminderAlreadySent,
} from '../utils/subscriptionExpiryReminder.js';

const DAY_MS = 24 * 60 * 60 * 1000;

test('7-day reminder window supports retries until one day remains', () => {
  const now = new Date('2027-01-01T09:00:00.000Z');
  const { minExpiry, maxExpiry } = getExpiryReminderWindow(now, 7, 1);

  assert.equal(minExpiry.toISOString(), '2027-01-02T09:00:00.000Z');
  assert.equal(maxExpiry.toISOString(), '2027-01-08T09:00:00.000Z');
});

test('1-day reminder window covers the final 24 hours', () => {
  const now = new Date('2027-01-01T09:00:00.000Z');
  const { minExpiry, maxExpiry } = getExpiryReminderWindow(now, 1, 0);

  assert.equal(minExpiry.toISOString(), now.toISOString());
  assert.equal(maxExpiry.getTime(), now.getTime() + DAY_MS);
});

test('remaining days are rounded up', () => {
  const now = new Date('2027-01-01T09:00:00.000Z');

  assert.equal(getDaysRemaining(new Date(now.getTime() + 7 * DAY_MS), now), 7);
  assert.equal(getDaysRemaining(new Date(now.getTime() + 6 * DAY_MS + 1), now), 7);
  assert.equal(getDaysRemaining(new Date(now.getTime() + DAY_MS), now), 1);
  assert.equal(getDaysRemaining(new Date(now.getTime() + 1), now), 1);
});

test('reminder is considered sent only for the same expiry date', () => {
  const expiry = new Date('2027-01-08T09:00:00.000Z');
  const differentExpiry = new Date('2027-01-09T09:00:00.000Z');

  assert.equal(isReminderAlreadySent(expiry, expiry), true);
  assert.equal(isReminderAlreadySent(expiry, differentExpiry), false);
  assert.equal(isReminderAlreadySent(null, expiry), false);
});
