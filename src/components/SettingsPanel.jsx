import React from 'react';
import { useGameStore } from '../store/gameStore';

const SettingsPanel = ({ isOpen, onClose }) => {
  const config = useGameStore(state => state.config);
  const updateConfig = useGameStore(state => state.updateConfig);
  const showCountDisplay = useGameStore(state => state.showCountDisplay);
  const toggleCountDisplay = useGameStore(state => state.toggleCountDisplay);

  if (!isOpen) return null;

  return (
    <div className="absolute top-4 right-4 z-50 glass-panel p-6 rounded-xl w-80 max-h-[80vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-[var(--color-gold)] font-bold uppercase tracking-widest text-lg">Table Rules</h3>
        <button onClick={onClose} className="text-xl leading-none text-gray-400 hover:text-white">&times;</button>
      </div>

      <div className="flex flex-col gap-4">
        {/* Toggle Option */}
        <label className="flex justify-between items-center cursor-pointer">
          <span className="text-sm text-gray-200">Dealer Hits Soft 17 (H17)</span>
          <input 
            type="checkbox" 
            checked={config.h17}
            onChange={(e) => updateConfig({ h17: e.target.checked })}
            className="w-5 h-5 accent-[var(--color-gold)]"
          />
        </label>

        <label className="flex justify-between items-center cursor-pointer">
          <span className="text-sm text-gray-200">Double After Split (DAS)</span>
          <input 
            type="checkbox" 
            checked={config.dasAllowed}
            onChange={(e) => updateConfig({ dasAllowed: e.target.checked })}
            className="w-5 h-5 accent-[var(--color-gold)]"
          />
        </label>

        <label className="flex justify-between items-center cursor-pointer">
          <span className="text-sm text-gray-200">Late Surrender</span>
          <input 
            type="checkbox" 
            checked={config.surrenderAllowed}
            onChange={(e) => updateConfig({ surrenderAllowed: e.target.checked })}
            className="w-5 h-5 accent-[var(--color-gold)]"
          />
        </label>

        <hr className="border-white/10 my-2" />

        <h4 className="text-[var(--color-gold)] font-bold uppercase tracking-widest text-sm mb-2">Trainer Settings</h4>

        <label className="flex justify-between items-center cursor-pointer">
          <span className="text-sm text-gray-200">Show Count Display</span>
          <input 
            type="checkbox" 
            checked={showCountDisplay}
            onChange={toggleCountDisplay}
            className="w-5 h-5 accent-[var(--color-gold)]"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-200">Feedback Mode</span>
          <select 
            className="bg-gray-800 text-white p-2 rounded border border-gray-600 outline-none text-sm"
            value={config.feedbackMode}
            onChange={(e) => updateConfig({ feedbackMode: e.target.value })}
          >
            <option value="INSTANT">Instant (After Mistake)</option>
            <option value="END">End of Hand</option>
            <option value="OFF">Exam Mode (No Feedback)</option>
          </select>
        </label>
        
        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-200">Deal Speed (ms per card)</span>
          <input 
             type="range"
             min="100"
             max="1000"
             step="100"
             value={config.dealSpeed}
             onChange={(e) => updateConfig({ dealSpeed: parseInt(e.target.value, 10) })}
             className="w-full accent-[var(--color-gold)]"
          />
          <span className="text-xs text-right text-gray-400">{config.dealSpeed}ms</span>
        </label>
      </div>
    </div>
  );
};

export default SettingsPanel;
