const DAY_MS = 24 * 60 * 60 * 1000;

export function getExpiryReminderWindow(now, days, minDays) {
  return {
    minExpiry: new Date(now.getTime() + minDays * DAY_MS),
    maxExpiry: new Date(now.getTime() + days * DAY_MS),
  };
}

export function getDaysRemaining(expiryDate, now) {
  return Math.ceil(
    (new Date(expiryDate).getTime() - now.getTime()) / DAY_MS,
  );
}

export function isReminderAlreadySent(sentFor, currentPeriodEnd) {
  if (!sentFor || !currentPeriodEnd) return false;

  return new Date(sentFor).getTime() ===
    new Date(currentPeriodEnd).getTime();
}
