// Hi-Lo system: 2–6 = +1, 7–9 = 0, 10–A = -1

export const getCardCountValue = (rank) => {
  if (['2', '3', '4', '5', '6'].includes(rank)) return 1;
  if (['7', '8', '9'].includes(rank)) return 0;
  if (['10', 'J', 'Q', 'K', 'A'].includes(rank)) return -1;
  return 0; // Default fallback
};

export const getRunningCount = (dealtCards) => {
  return dealtCards.reduce((count, card) => count + getCardCountValue(card.rank), 0);
};

export const getDecksRemaining = (remainingShoe) => {
  return Math.max(0.5, remainingShoe.length / 52); // Minimum half deck to avoid huge true counts
};

export const getTrueCount = (runningCount, decksRemaining) => {
  if (decksRemaining === 0) return 0;
  // Round true count to nearest half or whole number, typically floor or round is used.
  // Standard practice is floor or round, let's round for simplicity
  return Math.round(runningCount / decksRemaining);
};
