import React from 'react';
import { useGameStore } from '../store/gameStore';
import { getRunningCount, getDecksRemaining, getTrueCount } from '../game/counting';

const CountDisplay = () => {
  const showCountDisplay = useGameStore(state => state.showCountDisplay);
  const shoe = useGameStore(state => state.shoe);
  const discard = useGameStore(state => state.discard);

  if (!showCountDisplay) {
    return null;
  }

  // Calculate count from discard pile
  const runningCount = getRunningCount(discard);
  const decksRemaining = getDecksRemaining(shoe);
  const trueCount = getTrueCount(runningCount, decksRemaining);

  return (
    <div className="glass-panel p-4 rounded-xl flex flex-col gap-2 min-w-[200px]">
      <div className="text-gray-400 text-xs font-bold uppercase tracking-widest text-center border-b border-white/10 pb-2 mb-1">
        Count Statistics
      </div>
      
      <div className="flex justify-between items-center">
        <span className="text-sm">Running Count:</span>
        <span className={`font-mono font-bold text-lg ${runningCount > 0 ? 'text-green-400' : runningCount < 0 ? 'text-red-400' : 'text-white'}`}>
          {runningCount > 0 ? '+' : ''}{runningCount}
        </span>
      </div>
      
      <div className="flex justify-between items-center">
        <span className="text-sm">True Count:</span>
        <span className={`font-mono font-bold text-lg ${trueCount > 0 ? 'text-green-400' : trueCount < 0 ? 'text-red-400' : 'text-white'}`}>
          {trueCount > 0 ? '+' : ''}{trueCount}
        </span>
      </div>
      
      <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/10 text-xs text-gray-400">
        <span>Decks Remaining:</span>
        <span className="font-mono">{decksRemaining.toFixed(1)}</span>
      </div>
    </div>
  );
};

export default CountDisplay;
