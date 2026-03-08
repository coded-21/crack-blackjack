import React from 'react';
import { useGameStore } from '../store/gameStore';
import { GAME_PHASES, HAND_STATUS } from '../game/gameState';
import { getValidActions } from '../game/actions';
import { useBlackjack } from '../hooks/useBlackjack';

const ActionBar = () => {
  const phase = useGameStore(state => state.phase);
  const seats = useGameStore(state => state.seats);
  const config = useGameStore(state => state.config);
  const dealerHand = useGameStore(state => state.dealerHand);
  const { hit, stand, double, split, surrender } = useBlackjack();

  // Example placeholders for functions that would be extracted from `useBlackjack.js` later
  // We'll pass them in as props or consume from a context eventually.
  // For UI development, let's just mock valid actions if phase is active.

  const isPlayerTurn = phase === GAME_PHASES.PLAYER_TURN;
  
  // Find active hand
  const activeSeat = seats[0]; // Simplification for 1 seat
  const activeHand = activeSeat?.hands.find(h => h.status === HAND_STATUS.ACTIVE);
  
  let validActions = { hit: false, stand: false, double: false, split: false, surrender: false, insurance: false };
  
  if (isPlayerTurn && activeHand) {
    const isFirstAction = activeHand.cards.length === 2 && !activeHand.isSplit;
    validActions = getValidActions(activeHand, activeSeat.hands.length - 1, isFirstAction, dealerHand[0], config);
  }

  if (!isPlayerTurn) {
    return null; // hide or disable buttons entirely
  }

  const btnClass = "px-6 py-3 font-bold rounded shadow-lg uppercase tracking-wide transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed";
  
  return (
    <div className="flex gap-4 glass-panel p-4 rounded-xl">
      <button 
        disabled={!validActions.hit} 
        onClick={() => hit()}
        className={`${btnClass} bg-green-700 hover:bg-green-600 text-white`}
      >
        Hit (H)
      </button>
      <button 
        disabled={!validActions.stand} 
        onClick={() => stand()}
        className={`${btnClass} bg-red-800 hover:bg-red-700 text-white`}
      >
        Stand (S)
      </button>
      <button 
        disabled={!validActions.double} 
        onClick={() => double()}
        className={`${btnClass} bg-yellow-600 hover:bg-yellow-500 text-black`}
      >
        Double (D)
      </button>
      <button 
        disabled={!validActions.split} 
        onClick={() => split()}
        className={`${btnClass} bg-blue-700 hover:bg-blue-600 text-white`}
      >
        Split (P)
      </button>
      
      {validActions.surrender && (
        <button 
          onClick={() => surrender()}
          className={`${btnClass} bg-gray-700 hover:bg-gray-600 text-white ml-4`}
        >
          Surrender (R)
        </button>
      )}
    </div>
  );
};

export default ActionBar;
