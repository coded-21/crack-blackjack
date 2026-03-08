import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const getSuitSymbol = (suit) => {
  switch (suit) {
    case 'hearts': return '♥';
    case 'diamonds': return '♦';
    case 'clubs': return '♣';
    case 'spades': return '♠';
    default: return '';
  }
};

const getSuitColor = (suit) => {
  return (suit === 'hearts' || suit === 'diamonds') ? 'text-red-600' : 'text-black';
};

const Card = ({ card, isFaceDown = false, index = 0, isStacked = false }) => {
  // Positioning adjustments for stacked cards in a player's hand
  const stackedStyle = isStacked ? {
    marginLeft: index > 0 ? '-2.5rem' : '0',
    marginTop: index > 0 ? '1.5rem' : '0',
  } : {};

  return (
    <motion.div
      layoutId={`card-${card?.suit}-${card?.rank}-${index}`} // for smooth layout/dealing
      initial={{ opacity: 0, y: -200, scale: 0.5, rotateY: 180 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotateY: isFaceDown ? 180 : 0 }}
      transition={{ 
        type: 'spring', 
        stiffness: 260, 
        damping: 20, 
        delay: index * 0.1, // deal timing stagger
      }}
      className={`relative w-24 h-36 rounded-lg shadow-xl shadow-black/50 border border-gray-300 flex-shrink-0 bg-white ${isStacked ? 'absolute top-0 left-0' : ''}`}
      style={{
        ...stackedStyle,
        transformStyle: 'preserve-3d',
        zIndex: index + 10
      }}
    >
      {/* Front of Card */}
      <div 
        className="absolute inset-0 backface-hidden flex flex-col justify-between p-2 rounded-lg bg-white"
        style={{ backfaceVisibility: 'hidden', transform: 'rotateY(0deg)' }}
      >
        {!isFaceDown && card && (
          <>
            {/* Top Left */}
            <div className={`text-xl font-bold leading-none ${getSuitColor(card.suit)}`}>
              <div>{card.rank}</div>
              <div className="text-2xl mt-[-4px]">{getSuitSymbol(card.suit)}</div>
            </div>
            
            {/* Center Symbol (Big) */}
            <div className={`flex justify-center items-center text-5xl opacity-80 ${getSuitColor(card.suit)}`}>
              {getSuitSymbol(card.suit)}
            </div>
            
            {/* Bottom Right (Upside down) */}
            <div className={`text-xl font-bold leading-none rotate-180 ${getSuitColor(card.suit)}`}>
              <div>{card.rank}</div>
              <div className="text-2xl mt-[-4px]">{getSuitSymbol(card.suit)}</div>
            </div>
          </>
        )}
      </div>

      {/* Back of Card */}
      <div 
        className="absolute inset-0 backface-hidden rounded-lg bg-blue-900 border-2 border-white flex items-center justify-center p-1"
        style={{ 
          backfaceVisibility: 'hidden', 
          transform: 'rotateY(180deg)',
          backgroundImage: 'radial-gradient(circle, #1e3a8a 20%, #172554 100%)'
        }}
      >
        <div className="w-full h-full border border-white/30 rounded flex items-center justify-center opacity-50">
          <div className="w-8 h-8 rotate-45 border-2 border-white/50" />
        </div>
      </div>
    </motion.div>
  );
};

export default Card;
