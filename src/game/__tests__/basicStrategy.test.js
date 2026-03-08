import { describe, it, expect } from 'vitest';
import { getBasicStrategyAction } from '../basicStrategy';

describe('Basic Strategy Lookups', () => {
  const allowedActions = { hit: true, stand: true, double: true, split: true, surrender: true };

  it('Player hard 16 vs Dealer 10 -> SURRENDER if allowed, else HIT', () => {
    // Expected 'R' code from getHardAction(16, 10).
    const action = getBasicStrategyAction({ value: 16, isSoft: false, isPair: false }, { rank: '10' }, allowedActions);
    expect(action).toBe('SURRENDER');

    const noSurrenderAllowed = { ...allowedActions, surrender: false };
    const fallbackAction = getBasicStrategyAction({ value: 16, isSoft: false, isPair: false }, { rank: '10' }, noSurrenderAllowed);
    expect(fallbackAction).toBe('HIT');
  });

  it('Player Pair 8s vs Dealer A -> SURRENDER if allowed, else SPLIT (Wait, rule says Rs against A? Let\'s check standard H17. Yes, surrender 8s against A. Wait, table says R)', () => {
    // getPairAction(8, 11) returns 'R'. 'R' maps to surrender or hit.
    const action = getBasicStrategyAction({ value: 16, isSoft: false, isPair: true, pairVal: 8 }, { rank: 'A' }, allowedActions);
    expect(action).toBe('SURRENDER');
  });

  it('Player Soft 18 vs Dealer 6 -> DOUBLE if allowed, else STAND', () => {
    // getSoftAction(18, 6) returns 'Ds'
    const action = getBasicStrategyAction({ value: 18, isSoft: true, isPair: false }, { rank: '6' }, allowedActions);
    expect(action).toBe('DOUBLE');

    const noDoubleAllowed = { ...allowedActions, double: false };
    const standFallback = getBasicStrategyAction({ value: 18, isSoft: true, isPair: false }, { rank: '6' }, noDoubleAllowed);
    expect(standFallback).toBe('STAND');
  });

  it('Player Hard 11 vs Dealer A -> DOUBLE if allowed', () => {
    // getHardAction(11, 11) returns 'D' in H17
    const action = getBasicStrategyAction({ value: 11, isSoft: false, isPair: false }, { rank: 'A' }, allowedActions);
    expect(action).toBe('DOUBLE');
  });
});
