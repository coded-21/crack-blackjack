import { describe, it, expect } from 'vitest';
import { getValidActions } from '../actions';
import { resolveHand, RESOLUTION_OUTCOMES } from '../resolution';
import { runDealerTurn } from '../dealer';
import { HAND_STATUS } from '../gameState';

describe('Action Validation', () => {
  const mockConfig = { dasAllowed: true, maxSplits: 3, surrenderAllowed: true };

  it('allows actions correctly for initial dealt pair of same value', () => {
    // Both 10 and Q are 10-valued, but their ranks differ. Wait, rules allow splitting any 10-value?
    // Let's test a true pair.
    const hand = { cards: [{ rank: '8' }, { rank: '8' }], status: HAND_STATUS.ACTIVE };
    const actions = getValidActions(hand, 0, true, { rank: '6' }, mockConfig);
    expect(actions.hit).toBe(true);
    expect(actions.stand).toBe(true);
    expect(actions.double).toBe(true);
    expect(actions.split).toBe(true);
    expect(actions.surrender).toBe(true);
    expect(actions.insurance).toBe(false); // dealer upcard 6
  });

  it('prohibits splitting non-pairs', () => {
    const hand = { cards: [{ rank: '8' }, { rank: '7' }], status: HAND_STATUS.ACTIVE };
    const actions = getValidActions(hand, 0, true, { rank: 'A' }, mockConfig);
    expect(actions.split).toBe(false);
    expect(actions.insurance).toBe(true); // dealer has an A
  });

  it('prohibits surrender if not first action', () => {
    const hand = { cards: [{ rank: '8' }, { rank: '7' }], status: HAND_STATUS.ACTIVE };
    const actions = getValidActions(hand, 0, false, { rank: 'A' }, mockConfig); // not first action
    expect(actions.surrender).toBe(false);
  });
});

describe('Dealer Logic', () => {
  const config = { h17: true };
  
  it('dealer hits soft 17 and stands on hard 17', () => {
    const shoe = [{ rank: 'K' }, { rank: '5' }]; // Shoe gives K (10)
    const soft17 = [{ rank: 'A' }, { rank: '6' }]; // Dealer has A, 6
    const res = runDealerTurn(shoe, soft17, config);
    // Dealer hits, gets K. Hand becomes A, 6, K = 17 (hard) -> stands.
    expect(res.finalDealerHand.length).toBe(3);
  });
});

describe('Resolution', () => {
  const config = { blackjackPayout: 1.5 };
  
  it('resolves player blackjack', () => {
    const playerHand = { bet: 10, cards: [{ rank: 'A' }, { rank: 'J' }], status: HAND_STATUS.ACTIVE };
    const dealerCards = [{ rank: '9' }, { rank: '10' }];
    
    const res = resolveHand(playerHand, dealerCards, config);
    expect(res.outcome).toBe(RESOLUTION_OUTCOMES.BLACKJACK);
    expect(res.payout).toBe(25); // Bet 10 + 15 win
  });

  it('resolves push on tied value', () => {
    const playerHand = { bet: 10, cards: [{ rank: '10' }, { rank: '7' }], status: HAND_STATUS.STANDING };
    const dealerCards = [{ rank: '8' }, { rank: '9' }]; // 17 vs 17
    
    const res = resolveHand(playerHand, dealerCards, config);
    expect(res.outcome).toBe(RESOLUTION_OUTCOMES.PUSH);
    expect(res.payout).toBe(10);
  });
});
