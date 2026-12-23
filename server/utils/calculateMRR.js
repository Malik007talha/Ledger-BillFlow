const PER_MONTH = { weekly: 52 / 12, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 };

/** Monthly recurring revenue in minor units, net of discounts and excluding tax. */
export function calculateMRR(subscriptions) {
  return Math.round(
    subscriptions.reduce((sum, s) => {
      const net = s.amount * (1 - (s.discountBps || 0) / 10_000);
      return sum + net * PER_MONTH[s.interval];
    }, 0),
  );
}
