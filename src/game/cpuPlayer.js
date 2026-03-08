import { getBasicStrategyAction } from '../data/basicStrategy';
import { calculateHandValue } from './deck';

// The CPU player relies completely on basic strategy lookup
export const playCpuHand = (cpuHand, dealerUpcard, allowedActions) => {
  const handValueInfo = calculateHandValue(cpuHand.cards);
  
  const isPair = cpuHand.cards.length === 2 && cpuHand.cards[0].rank === cpuHand.cards[1].rank;
  const pairVal = isPair ? (parseInt(cpuHand.cards[0].rank, 10) || (['J','Q','K'].includes(cpuHand.cards[0].rank) ? 10 : 11)) : null;

  const handInfo = {
    value: handValueInfo.value,
    isSoft: handValueInfo.isSoft,
    isPair,
    pairVal
  };

  return getBasicStrategyAction(handInfo, dealerUpcard, allowedActions);
};
