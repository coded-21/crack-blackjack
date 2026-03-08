import { describe, it, expect } from 'vitest';
import { evaluateAction, createSessionStats, recordMistake, recordCorrectDecision } from '../evaluator';
import { HAND_STATUS } from '../gameState';

describe('Mistake Tracker & Evaluator', () => {
  const allowedActions = { hit: true, stand: true, double: true, split: true, surrender: true };

  it('correctly evaluates a good baseline move', () => {
    // Player has 16, Dealer 10 -> Basic Strategy says SURRENDER (or HIT).
    const hand = { cards: [{ rank: '10' }, { rank: '6' }] };
    const dealerUpcard = { rank: '10' };
    
    const evaluation = evaluateAction('SURRENDER', hand, dealerUpcard, allowedActions);
    expect(evaluation.isCorrect).toBe(true);
    expect(evaluation.correctAction).toBe('SURRENDER');
    expect(evaluation.playerAction).toBe('SURRENDER');
  });

  it('flags a bad move', () => {
    // Player has 20 vs Dealer 6 -> Should STAND, Player HITS.
    const hand = { cards: [{ rank: '10' }, { rank: 'K' }] };
    const dealerUpcard = { rank: '6' };
    
    const evaluation = evaluateAction('HIT', hand, dealerUpcard, allowedActions);
    expect(evaluation.isCorrect).toBe(false);
    expect(evaluation.correctAction).toBe('STAND');
  });

  it('maintains session stats', () => {
    let stats = createSessionStats();
    stats = recordCorrectDecision(stats);
    expect(stats.correctDecisions).toBe(1);
    expect(stats.totalDecisions).toBe(1);

    stats = recordMistake(stats, { type: 'Should have hit', handValue: 16 });
    expect(stats.mistakes.length).toBe(1);
    expect(stats.totalDecisions).toBe(2);
  });
});
