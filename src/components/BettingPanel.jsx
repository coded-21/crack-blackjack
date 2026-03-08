import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { GAME_PHASES } from '../game/gameState';
import { useBlackjack } from '../hooks/useBlackjack';

const CHIPS = [
  { value: 5, color: 'bg-red-600', border: 'border-white' },
  { value: 25, color: 'bg-green-600', border: 'border-white' },
  { value: 100, color: 'bg-black', border: 'border-yellow-500' },
  { value: 500, color: 'bg-purple-800', border: 'border-yellow-500' },
];

const BettingPanel = () => {
  const phase = useGameStore(state => state.phase);
  const [currentBet, setCurrentBet] = useState(0);
  const { deal } = useBlackjack();

  if (phase !== GAME_PHASES.BETTING) {
    return null;
  }

  const addBet = (amount) => {
    setCurrentBet(prev => prev + amount);
  };

  const clearBet = () => setCurrentBet(0);

  return (
    <div className="flex flex-col gap-4 glass-panel p-4 rounded-xl items-center w-full max-w-sm">
      <div className="text-xl text-[var(--color-gold)] font-bold">
        Current Bet: ${currentBet}
      </div>
      
      <div className="flex gap-3 justify-center">
        {CHIPS.map(chip => (
          <button
            key={chip.value}
            onClick={() => addBet(chip.value)}
            className={`w-14 h-14 rounded-full border-[6px] border-dashed ${chip.border} ${chip.color} shadow-lg shadow-black flex items-center justify-center font-bold text-lg text-white transform hover:scale-110 transition-transform`}
          >
            {chip.value}
          </button>
        ))}
      </div>
      
      <div className="flex gap-4 mt-2 w-full">
        <button 
          onClick={clearBet}
          className="flex-1 py-2 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded uppercase text-sm"
        >
          Clear
        </button>
        <button 
          disabled={currentBet === 0}
          onClick={() => deal(currentBet)}
          className="flex-1 py-2 bg-[var(--color-gold-dark)] hover:bg-[var(--color-gold)] text-black font-bold rounded uppercase text-sm disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Deal
        </button>
      </div>
    </div>
  );
};

export default BettingPanel;
