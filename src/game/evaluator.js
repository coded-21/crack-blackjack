import { getBasicStrategyAction } from '../data/basicStrategy';
import { calculateHandValue } from './deck';

// Evaluates a single action and returns whether it was correct, plus the expected action
export const evaluateAction = (playerAction, hand, dealerUpcard, allowedActions) => {
  const handValueInfo = calculateHandValue(hand.cards);
  
  // Format handInfo for basicStrategy lookups
  const isPair = hand.cards.length === 2 && hand.cards[0].rank === hand.cards[1].rank;
  const pairVal = isPair ? (parseInt(hand.cards[0].rank, 10) || (['J','Q','K'].includes(hand.cards[0].rank) ? 10 : 11)) : null;

  const handInfo = {
    value: handValueInfo.value,
    isSoft: handValueInfo.isSoft,
    isPair,
    pairVal
  };

  const correctAction = getBasicStrategyAction(handInfo, dealerUpcard, allowedActions);
  
  return {
    isCorrect: playerAction === correctAction,
    correctAction,
    playerAction
  };
};

export const createSessionStats = () => ({
  totalDecisions: 0,
  correctDecisions: 0,
  mistakes: [], // Array of mistake objects
  handsPlayed: 0,
  countQueries: 0,
  correctCountQueries: 0,
});

export const recordMistake = (stats, mistakeInfo) => {
  return {
    ...stats,
    totalDecisions: stats.totalDecisions + 1,
    mistakes: [...stats.mistakes, mistakeInfo],
  };
};

export const recordCorrectDecision = (stats) => {
  return {
    ...stats,
    totalDecisions: stats.totalDecisions + 1,
    correctDecisions: stats.correctDecisions + 1,
  };
};

export const evaluateCountAccuracy = (playerGuess, actualTrueCount) => {
  return playerGuess === actualTrueCount; // Strict accuracy for now
};

export const recordCountQuery = (stats, isCorrect) => {
  return {
    ...stats,
    countQueries: stats.countQueries + 1,
    correctCountQueries: stats.correctCountQueries + (isCorrect ? 1 : 0),
  };
};
