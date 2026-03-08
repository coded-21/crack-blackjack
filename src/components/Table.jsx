import React from 'react';
import Card from './Card';
import ActionBar from './ActionBar';
import BettingPanel from './BettingPanel';
import { useGameStore } from '../store/gameStore';
import { GAME_PHASES } from '../game/gameState';

const Table = () => {
  const phase = useGameStore(state => state.phase);
  const dealerHand = useGameStore(state => state.dealerHand);
  const seats = useGameStore(state => state.seats);

  return (
    <div className="w-full h-full flex flex-col justify-between items-center relative">
      {/* Dealer Area */}
      <div className="w-full flex flex-col items-center justify-start mt-4 min-h-[160px]">
        <div className="text-white/60 mb-2 uppercase tracking-widest text-sm">Dealer</div>
        <div className="flex justify-center gap-2 relative">
          {dealerHand.map((card, idx) => (
            <Card 
              key={`dealer-card-${idx}`} 
              card={card} 
              isFaceDown={idx === 1 && phase !== GAME_PHASES.RESOLUTION && phase !== GAME_PHASES.DEALER_TURN} 
              index={idx} 
            />
          ))}
        </div>
      </div>

      {/* Center Logo / Rules Text */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center opacity-30 pointer-events-none">
        <h2 className="text-5xl font-serif text-[var(--color-gold)] mb-2">BLACKJACK</h2>
        <p className="text-lg">BLACKJACK PAYS 3 TO 2</p>
        <p className="text-sm">Dealer must draw to 16 and stand on all 17s</p>
      </div>

      {/* Players Area */}
      <div className="w-full flex justify-center gap-16 mb-24 items-end min-h-[220px]">
        {seats.map((seat) => (
          <div key={`seat-${seat.id}`} className="flex flex-col items-center relative">
            {/* Hands for this seat */}
            <div className="flex gap-8 mb-4">
              {seat.hands.map((hand, handIdx) => (
                <div key={`hand-${handIdx}`} className="flex flex-col items-center">
                  <div className="flex mb-2 relative">
                    {hand.cards.map((card, cIdx) => (
                      <Card 
                        key={`seat-${seat.id}-hand-${handIdx}-card-${cIdx}`} 
                        card={card} 
                        index={cIdx} 
                        isStacked={true}
                      />
                    ))}
                  </div>
                  {/* Bet indicator */}
                  {hand.bet > 0 && (
                     <div className="w-12 h-12 rounded-full border-4 border-dashed border-white/20 flex items-center justify-center font-bold text-lg bg-green-900 shadow-xl z-20">
                       ${hand.bet}
                     </div>
                  )}
                </div>
              ))}
            </div>

            {/* Betting circle if no hands active (betting phase) */}
            {phase === GAME_PHASES.BETTING && seat.hands.length === 0 && (
              <div className="w-24 h-24 rounded-full border-4 border-white/30 flex items-center justify-center text-white/50 text-sm">
                PLACE BET
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Controls Area (Bottom) */}
      <div className="absolute bottom-0 left-0 w-full p-6 flex justify-between items-end">
         <div className="w-1/3">
           <BettingPanel />
         </div>
         <div className="w-1/3 flex justify-center">
           <ActionBar />
         </div>
         <div className="w-1/3 flex justify-end">
           {/* Placeholder for Count Display */}
         </div>
      </div>
    </div>
  );
};

export default Table;
