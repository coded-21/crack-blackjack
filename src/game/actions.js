import { HAND_STATUS } from './gameState';
import { calculateHandValue } from './deck';

export const canHit = (hand) => {
  return hand.status === HAND_STATUS.ACTIVE;
};

export const canStand = (hand) => {
  return hand.status === HAND_STATUS.ACTIVE;
};

export const canDouble = (hand, config) => {
  if (hand.status !== HAND_STATUS.ACTIVE) return false;
  if (hand.cards.length !== 2) return false;
  // If DAS (Double After Split) is false and hand is a split hand
  if (hand.isSplit && !config.dasAllowed) return false;
  
  return true;
};

export const canSplit = (hand, splitsCount, config) => {
  if (hand.status !== HAND_STATUS.ACTIVE) return false;
  if (hand.cards.length !== 2) return false;
  
  // Cards must have same rank value (e.g. 10 and J are both 10 in value, but rules differ on if they can be split.
  // Standard rule: Must be same rank (e.g. 10 and 10), but many casinos allow any two 10-valued cards.
  // Let's stick to true pairs (rank === rank) for simplicity or value === value.
  // We'll use matching getCardValue for this.
  const val1 = parseInt(hand.cards[0].rank) || (['J', 'Q', 'K'].includes(hand.cards[0].rank) ? 10 : 11);
  const val2 = parseInt(hand.cards[1].rank) || (['J', 'Q', 'K'].includes(hand.cards[1].rank) ? 10 : 11);
  
  if (val1 !== val2) return false;

  // Re-split limit
  if (splitsCount >= config.maxSplits) return false;

  return true;
};

export const canSurrender = (hand, firstAction, config) => {
  if (!config.surrenderAllowed) return false;
  if (hand.status !== HAND_STATUS.ACTIVE) return false;
  if (hand.cards.length !== 2) return false;
  if (hand.isSplit) return false;
  if (!firstAction) return false; // Must be very first action of hand
  return true;
};

export const canTakeInsurance = (dealerUpcard) => {
  return dealerUpcard && dealerUpcard.rank === 'A';
};

export const getValidActions = (hand, splitsCount, firstAction, dealerUpcard, config) => {
  return {
    hit: canHit(hand),
    stand: canStand(hand),
    double: canDouble(hand, config),
    split: canSplit(hand, splitsCount, config),
    surrender: canSurrender(hand, firstAction, config),
    insurance: dealerUpcard && hand.cards.length === 2 && !hand.isSplit ? canTakeInsurance(dealerUpcard) : false,
  };
};
