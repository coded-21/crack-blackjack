import { useCallback } from 'react';
import { useGameStore } from '../store/gameStore';
import { GAME_PHASES, HAND_STATUS } from '../game/gameState';
import { createShoe, shuffle, dealCard, calculateHandValue } from '../game/deck';
import { getValidActions } from '../game/actions';
import { runDealerTurn } from '../game/dealer';
import { resolveHand } from '../game/resolution';
import { evaluateAction, recordMistake, recordCorrectDecision } from '../game/evaluator';

export const useBlackjack = () => {
  const store = useGameStore();

  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  // UTILS
  const initializeShoe = () => {
    let newShoe = createShoe(store.config.numDecks);
    newShoe = shuffle(newShoe);
    store.setShoe(newShoe);
    return newShoe;
  };

  const getActiveSeat = () => store.seats[0]; // Simplification for 1 human player
  
  const finishHand = () => {
    // Resolve outcomes
    const currentDealer = useGameStore.getState().dealerHand;
    const currentSeats = useGameStore.getState().seats;
    
    let currentBankroll = useGameStore.getState().bankroll;
    
    const updatedSeats = currentSeats.map(seat => {
      const updatedHands = seat.hands.map(hand => {
        const resolution = resolveHand(hand, currentDealer, store.config);
        currentBankroll += resolution.payout;
        return { ...hand, ...resolution }; // Merging outcome, payout, message
      });
      return { ...seat, hands: updatedHands };
    });
    
    store.updateSeat(updatedSeats[0].id, updatedSeats[0]);
    
    // Replace bankroll completely to reflect exact additions
    useGameStore.setState({ bankroll: currentBankroll });
    
    // Check if shoe needs reshuffling (cut card ~ 75%)
    const currentShoe = useGameStore.getState().shoe;
    const penetration = 1 - (currentShoe.length / (store.config.numDecks * 52));
    if (penetration > 0.75) {
       initializeShoe();
       // In a real app we'd trigger a shuffle animation toast here
    }
  };

  const dealerPlaySequence = async () => {
    store.setPhase(GAME_PHASES.DEALER_TURN);
    await delay(store.config.dealSpeed);
    
    const { finalDealerHand, remainingShoe } = runDealerTurn(
      useGameStore.getState().shoe, 
      useGameStore.getState().dealerHand, 
      store.config
    );
    
    store.setDealerHand(finalDealerHand);
    store.setShoe(remainingShoe);
    
    // Wait for animations to finish before resolving
    await delay(1000); 
    
    store.setPhase(GAME_PHASES.RESOLUTION);
    finishHand();
    
    await delay(2000); // Let player see result
    
    // Cleanup for next hand
    cleanupRound();
  };

  const cleanupRound = () => {
    let discardBuffer = [...useGameStore.getState().dealerHand];
    useGameStore.getState().seats.forEach(seat => {
      seat.hands.forEach(h => discardBuffer.push(...h.cards));
    });
    
    store.addToDiscard(discardBuffer);
    store.setDealerHand([]);
    store.updateSeat(0, { hands: [] });
    store.setPhase(GAME_PHASES.BETTING);
  };

  const proceedToNextHandOrDealer = async () => {
    const seat = useGameStore.getState().seats[0];
    const hasActiveHands = seat.hands.some(h => h.status === HAND_STATUS.ACTIVE);
    
    if (!hasActiveHands) {
      await dealerPlaySequence();
    }
  };


  // PLAYER ACTIONS
  const deal = async (betAmount) => {
    if (store.phase !== GAME_PHASES.BETTING) return;
    
    let currentShoe = store.shoe;
    if (currentShoe.length < 15) {
      currentShoe = initializeShoe();
    }

    useGameStore.setState({ bankroll: store.bankroll - betAmount });

    store.setPhase(GAME_PHASES.DEALING);
    
    // Sequence: Player 1 -> Dealer Face Down -> Player 2 -> Dealer Face Up
    // Since we just have 1 player, it's P1, D1, P2, D2
    const dealSequence = [];
    
    // Initial Hand Config
    const playerHand = { cards: [], bet: betAmount, status: HAND_STATUS.ACTIVE, isDoubled: false, isSplit: false };
    const dHand = [];

    // P 1
    let result = dealCard(currentShoe);
    playerHand.cards.push(result.card);
    currentShoe = result.remainingShoe;
    
    store.updateSeat(0, { hands: [playerHand] });
    await delay(store.config.dealSpeed);

    // D 1
    result = dealCard(currentShoe);
    dHand.push(result.card);
    currentShoe = result.remainingShoe;
    
    store.setDealerHand([...dHand]);
    await delay(store.config.dealSpeed);

    // P 2
    result = dealCard(currentShoe);
    const p1Card2 = result.card;
    currentShoe = result.remainingShoe;
    
    // create a new object to trigger react render
    const updatedPlayerHand = { ...playerHand, cards: [...playerHand.cards, p1Card2] };
    store.updateSeat(0, { hands: [updatedPlayerHand] });
    await delay(store.config.dealSpeed);

    // D 2
    result = dealCard(currentShoe);
    dHand.push(result.card);
    currentShoe = result.remainingShoe;
    store.setShoe(currentShoe); // Save shoe state finally
    
    store.setDealerHand([...dHand]);
    await delay(store.config.dealSpeed);

    // Initial Checks
    const pVal = calculateHandValue(updatedPlayerHand.cards);
    const dVal = calculateHandValue(dHand);

    if (pVal.isBlackjack) {
       store.updateSeat(0, { hands: [{ ...updatedPlayerHand, status: HAND_STATUS.STANDING }] });
       await delay(500);
       await dealerPlaySequence();
       return;
    }

    // Dealer Blackjack peek logic (simplified: if dealer has 10/A, dealer peeks, if BJ, round ends instantly)
    const upcard = dHand[0];
    if (['10', 'J', 'Q', 'K', 'A'].includes(upcard.rank)) {
       await delay(500);
       if (dVal.isBlackjack) {
          store.updateSeat(0, { hands: [{ ...updatedPlayerHand, status: HAND_STATUS.STANDING }] });
          await dealerPlaySequence();
          return;
       }
    }

    store.setPhase(GAME_PHASES.PLAYER_TURN);
  };

  const validateAndFeedback = (actionType) => {
    const seat = useGameStore.getState().seats[0];
    const activeHand = seat.hands.find(h => h.status === HAND_STATUS.ACTIVE);
    if (!activeHand) return false;

    const validActions = getValidActions(activeHand, seat.hands.length - 1, activeHand.cards.length === 2 && !activeHand.isSplit, useGameStore.getState().dealerHand[0], store.config);
    
    const evaluation = evaluateAction(actionType, activeHand, useGameStore.getState().dealerHand[0], validActions);
    
    let stats = useGameStore.getState().sessionStats;
    if (evaluation.isCorrect) {
       stats = recordCorrectDecision(stats);
    } else {
       stats = recordMistake(stats, { type: evaluation.correctAction, handValue: calculateHandValue(activeHand.cards).value });
       
       if (store.config.feedbackMode !== 'OFF') {
         store.setCoachMessage({
           mistakeMsg: evaluation.playerAction,
           expectedMsg: evaluation.correctAction
         });
         
         // In INSTANT mode, wait briefly? No, we just pop the toast
       }
    }
    useGameStore.setState({ sessionStats: stats });
    
    return { activeHand, evaluation, seat };
  };

  const hit = async () => {
    const { activeHand, seat, evaluation } = validateAndFeedback('HIT');
    if (!activeHand) return null;

    let currentShoe = useGameStore.getState().shoe;
    const { card, remainingShoe } = dealCard(currentShoe);
    
    const newCards = [...activeHand.cards, card];
    const val = calculateHandValue(newCards);
    
    let status = HAND_STATUS.ACTIVE;
    if (val.isBust) status = HAND_STATUS.BUSTED;
    if (val.value === 21) status = HAND_STATUS.STANDING;

    const newHand = { ...activeHand, cards: newCards, status };
    const newHands = seat.hands.map(h => h === activeHand ? newHand : h);
    
    store.updateSeat(0, { hands: newHands });
    store.setShoe(remainingShoe);

    if (val.isBust || val.value === 21) {
       await delay(500);
       proceedToNextHandOrDealer();
    }
    
    return evaluation;
  };

  const stand = async () => {
    const { activeHand, seat, evaluation } = validateAndFeedback('STAND');
    if (!activeHand) return null;

    const newHand = { ...activeHand, status: HAND_STATUS.STANDING };
    const newHands = seat.hands.map(h => h === activeHand ? newHand : h);
    
    store.updateSeat(0, { hands: newHands });
    proceedToNextHandOrDealer();
    return evaluation;
  };

  const double = async () => {
    const { activeHand, seat, evaluation } = validateAndFeedback('DOUBLE');
    if (!activeHand) return null;

    useGameStore.setState({ bankroll: store.bankroll - activeHand.bet });

    let currentShoe = useGameStore.getState().shoe;
    const { card, remainingShoe } = dealCard(currentShoe);
    
    const newCards = [...activeHand.cards, card];
    const val = calculateHandValue(newCards);
    
    const status = val.isBust ? HAND_STATUS.BUSTED : HAND_STATUS.STANDING;
    const newHand = { ...activeHand, cards: newCards, bet: activeHand.bet * 2, isDoubled: true, status };
    const newHands = seat.hands.map(h => h === activeHand ? newHand : h);

    store.updateSeat(0, { hands: newHands });
    store.setShoe(remainingShoe);

    await delay(500);
    proceedToNextHandOrDealer();
    return evaluation;
  };

  const split = async () => {
    const { activeHand, seat, evaluation } = validateAndFeedback('SPLIT');
    if (!activeHand) return null;

    useGameStore.setState({ bankroll: store.bankroll - activeHand.bet });

    const card1 = activeHand.cards[0];
    const card2 = activeHand.cards[1];

    let currentShoe = useGameStore.getState().shoe;
    
    // Deal 1 card to split hand 1
    const res1 = dealCard(currentShoe);
    const hand1 = { ...activeHand, cards: [card1, res1.card], isSplit: true, status: HAND_STATUS.ACTIVE };
    currentShoe = res1.remainingShoe;

    // Deal 1 card to split hand 2
    const res2 = dealCard(currentShoe);
    const hand2 = { cards: [card2, res2.card], bet: activeHand.bet, status: HAND_STATUS.ACTIVE, isDoubled: false, isSplit: true };
    currentShoe = res2.remainingShoe;

    // Replace old hand with two new hands
    const handIndex = seat.hands.indexOf(activeHand);
    const newHands = [...seat.hands.slice(0, handIndex), hand1, hand2, ...seat.hands.slice(handIndex + 1)];

    store.updateSeat(0, { hands: newHands });
    store.setShoe(currentShoe);
    
    // Check if aces were split (usually stand immediately)
    if (card1.rank === 'A') {
      const splitAcesHand1 = { ...hand1, status: HAND_STATUS.STANDING };
      const splitAcesHand2 = { ...hand2, status: HAND_STATUS.STANDING };
      const finalizedHands = [...seat.hands.slice(0, handIndex), splitAcesHand1, splitAcesHand2, ...seat.hands.slice(handIndex + 1)];
      store.updateSeat(0, { hands: finalizedHands });
      await delay(500);
      proceedToNextHandOrDealer();
    }
    
    return evaluation;
  };

  const surrender = async () => {
    const { activeHand, seat, evaluation } = validateAndFeedback('SURRENDER');
    if (!activeHand) return null;

    const newHand = { ...activeHand, status: HAND_STATUS.SURRENDERED };
    const newHands = seat.hands.map(h => h === activeHand ? newHand : h);

    store.updateSeat(0, { hands: newHands });
    await delay(500);
    proceedToNextHandOrDealer();
    
    return evaluation;
  };

  return { deal, hit, stand, double, split, surrender };
};
