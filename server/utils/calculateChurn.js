/** Percentage of subscriptions live at the start of a window that ended during it. */
export function calculateChurn(liveAtStart, lost) {
  return liveAtStart ? Math.round((lost / liveAtStart) * 1000) / 10 : 0;
}
