import React from 'react';
import Table from './components/Table';
import CountDisplay from './components/CountDisplay';
import SettingsPanel from './components/SettingsPanel';
import CoachOverlay from './components/CoachOverlay';
import { useGameStore } from './store/gameStore';

function App() {
  const bankroll = useGameStore(state => state.bankroll);
  const coachMessage = useGameStore(state => state.coachMessage);
  const setCoachMessage = useGameStore(state => state.setCoachMessage);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  
  return (
    <div className="min-h-screen bg-[var(--color-casino-dark)] flex flex-col items-center justify-center p-4">
      {/* Header bar / Title */}
      <div className="w-full max-w-6xl flex justify-between items-center mb-6 z-10">
        <h1 className="text-3xl font-bold text-[var(--color-gold)] uppercase tracking-wider">Blackjack Trainer</h1>
        <div className="flex gap-6 items-center">
          <div className="text-xl font-bold text-[var(--color-gold)]">
            Bankroll: ${bankroll}
          </div>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="text-white/60 hover:text-white transition-colors p-2 text-2xl leading-none"
            title="Settings"
          >
            ⚙
          </button>
        </div>
      </div>

      {/* Main Table Layout */}
      <div className="flex-1 w-full max-w-6xl relative table-felt min-h-[70vh] flex flex-col items-center justify-between p-8 overflow-hidden shda">
        <Table />
      </div>
      
      {/* Footer / Credits */}
      <div className="mt-8 text-gray-400 text-sm z-10 w-full max-w-6xl flex justify-between">
        <div>Advanced Blackjack Simulator & Strategy Trainer</div>
        <div className="flex gap-4">
          <CountDisplay />
        </div>
      </div>

      <SettingsPanel isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      
      <CoachOverlay 
        isVisible={!!coachMessage} 
        mistakeMsg={coachMessage?.mistakeMsg} 
        expectedMsg={coachMessage?.expectedMsg} 
        onClose={() => setCoachMessage(null)} 
      />
    </div>
  );
}

export default App;
