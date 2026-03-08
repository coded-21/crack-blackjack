import { describe, it, expect } from 'vitest';
import { getRunningCount, getTrueCount, getCardCountValue } from '../counting';
import { createDeck } from '../deck';

describe('Card Counting - Hi-Lo System', () => {
  it('correctly assigns values to cards', () => {
    expect(getCardCountValue('2')).toBe(1);
    expect(getCardCountValue('6')).toBe(1);
    expect(getCardCountValue('7')).toBe(0);
    expect(getCardCountValue('9')).toBe(0);
    expect(getCardCountValue('10')).toBe(-1);
    expect(getCardCountValue('A')).toBe(-1);
  });

  it('calculates running count for a hand', () => {
    const cards = [{ rank: '2' }, { rank: 'J' }, { rank: '6' }]; // +1, -1, +1
    expect(getRunningCount(cards)).toBe(1);
  });

  it('verifies running count nets to 0 for a full deck', () => {
    const fullDeck = createDeck();
    expect(getRunningCount(fullDeck)).toBe(0);
  });

  it('calculates true count correctly', () => {
    // Rounding is used
    expect(getTrueCount(5, 2)).toBe(3); // 5/2 = 2.5 -> round to 3
    expect(getTrueCount(4, 2)).toBe(2); 
    expect(getTrueCount(-5, 2)).toBe(-2);
  });
});
