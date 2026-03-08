import { HAND_STATUS } from './gameState';
import { calculateHandValue } from './deck';

export const RESOLUTION_OUTCOMES = {
  WIN: 'WIN',
  LOSE: 'LOSE',
  PUSH: 'PUSH',
  BLACKJACK: 'BLACKJACK',
  SURRENDER: 'SURRENDER',
};

// Evaluates a single hand against the dealer's final hand and calculates payout
export const resolveHand = (playerHand, dealerCards, config) => {
  const bet = playerHand.bet;

  // Handle Surrender
  if (playerHand.status === HAND_STATUS.SURRENDERED) {
    return { outcome: RESOLUTION_OUTCOMES.SURRENDER, payout: bet * 0.5, message: 'Surrendered' };
  }

  const pValueObj = calculateHandValue(playerHand.cards);
  const dValueObj = calculateHandValue(dealerCards);

  // Handle Player Bust
  if (pValueObj.isBust) {
    return { outcome: RESOLUTION_OUTCOMES.LOSE, payout: 0, message: 'Busted' };
  }

  // Handle Player Blackjack
  if (pValueObj.isBlackjack) {
    if (dValueObj.isBlackjack) {
      return { outcome: RESOLUTION_OUTCOMES.PUSH, payout: bet, message: 'Blackjack Push' };
    }
    // Pay based on configuration (e.g. 1.5 for 3:2, 1.2 for 6:5)
    return { outcome: RESOLUTION_OUTCOMES.BLACKJACK, payout: bet + (bet * config.blackjackPayout), message: 'Blackjack!' };
  }

  // Handle Dealer Blackjack (non-BJ player)
  if (dValueObj.isBlackjack) {
    return { outcome: RESOLUTION_OUTCOMES.LOSE, payout: 0, message: 'Dealer Blackjack' };
  }

  // Handle Dealer Bust
  if (dValueObj.isBust) {
    return { outcome: RESOLUTION_OUTCOMES.WIN, payout: bet * 2, message: 'Dealer Busted' };
  }

  // Compare Totals
  if (pValueObj.value > dValueObj.value) {
    return { outcome: RESOLUTION_OUTCOMES.WIN, payout: bet * 2, message: 'Win' };
  } else if (pValueObj.value < dValueObj.value) {
    return { outcome: RESOLUTION_OUTCOMES.LOSE, payout: 0, message: 'Lose' };
  } else {
    return { outcome: RESOLUTION_OUTCOMES.PUSH, payout: bet, message: 'Push' };
  }
};
