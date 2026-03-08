import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CoachOverlay = ({ mistakeMsg, expectedMsg, isVisible, onClose }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="absolute z-50 left-1/2 top-1/4 transform -translate-x-1/2 -translate-y-1/2 
                     bg-red-900/90 backdrop-blur-md border border-red-500 rounded-xl shadow-2xl p-6 min-w-[300px]"
        >
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-white font-bold text-xl uppercase tracking-widest flex items-center gap-2">
              <span className="text-red-400 text-2xl">⚠</span> Strategy Mistake
            </h3>
            <button onClick={onClose} className="text-gray-300 hover:text-white text-xl leading-none">&times;</button>
          </div>
          
          <div className="mt-4 space-y-3">
            <div>
              <p className="text-red-200 text-sm uppercase">You Played</p>
              <p className="font-bold text-lg text-white">{mistakeMsg}</p>
            </div>
            
            <div className="bg-black/30 p-3 rounded-lg border border-white/10">
              <p className="text-green-400 text-sm uppercase">Basic Strategy</p>
              <p className="font-bold text-xl text-white">{expectedMsg}</p>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end">
             <button onClick={onClose} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded font-bold text-sm transition-colors">
               Acknowledge
             </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CoachOverlay;
