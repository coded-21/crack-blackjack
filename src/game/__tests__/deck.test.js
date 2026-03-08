import { describe, it, expect } from 'vitest';
import { calculateHandValue } from '../deck';

describe('calculateHandValue', () => {
  it('correctly calculates soft 16 for [A, 5]', () => {
    const result = calculateHandValue([{ rank: 'A' }, { rank: '5' }]);
    expect(result.value).toBe(16);
    expect(result.isSoft).toBe(true);
    expect(result.isBust).toBe(false);
  });

  it('correctly calculates hard 16 for [A, 5, 10]', () => {
    const result = calculateHandValue([{ rank: 'A' }, { rank: '5' }, { rank: '10' }]);
    expect(result.value).toBe(16);
    expect(result.isSoft).toBe(false);
    expect(result.isBust).toBe(false);
  });

  it('correctly calculates soft 12 for [A, A]', () => {
    const result = calculateHandValue([{ rank: 'A' }, { rank: 'A' }]);
    expect(result.value).toBe(12);
    expect(result.isSoft).toBe(true);
    expect(result.isBust).toBe(false);
  });

  it('correctly calculates hard 20 for [10, 10]', () => {
    const result = calculateHandValue([{ rank: '10' }, { rank: '10' }]);
    expect(result.value).toBe(20);
    expect(result.isSoft).toBe(false);
    expect(result.isBust).toBe(false);
  });

  it('correctly calculates soft 13 for [A, A, A]', () => {
    const result = calculateHandValue([{ rank: 'A' }, { rank: 'A' }, { rank: 'A' }]);
    expect(result.value).toBe(13);
    expect(result.isSoft).toBe(true);
    expect(result.isBust).toBe(false);
  });

  it('correctly detects blackjack', () => {
    const result = calculateHandValue([{ rank: 'A' }, { rank: 'K' }]);
    expect(result.value).toBe(21);
    expect(result.isBlackjack).toBe(true);
    expect(result.isBust).toBe(false);
  });
});
