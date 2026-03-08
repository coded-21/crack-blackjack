import { create } from 'zustand';
import { GAME_PHASES } from '../game/gameState';

const initialState = {
  // Configuration
  config: {
    numDecks: 6,
    h17: true,
    dasAllowed: true,
    blackjackPayout: 1.5, // 3:2
    surrenderAllowed: true,
    maxSplits: 3,
    dealSpeed: 400, // ms between cards
    numCpuPlayers: 0,
    feedbackMode: 'INSTANT', // INSTANT, END, OFF
  },
  
  // Player state
  bankroll: 1000,
  
  // Table state
  phase: GAME_PHASES.BETTING,
  shoe: [],
  discard: [],
  dealerHand: [],
  
  // Array of seat objects. For now, 1 player seat, but extensible.
  // Each seat can have multiple hands if split
  seats: [
    {
      id: 0,
      isHuman: true,
      hands: [], // each hand: { cards, bet, status, ... }
      isActive: true, // player playing this seat
    }
  ],
  
  // Tracking
  sessionStats: {
    totalDecisions: 0,
    correctDecisions: 0,
    mistakes: [],
    handsPlayed: 0,
    countQueries: 0,
    correctCountQueries: 0,
  },
  
  showCountDisplay: false,
  coachMessage: null, // { mistakeMsg: 'HIT', expectedMsg: 'STAND' }
};

export const useGameStore = create((set) => ({
  ...initialState,
  
  // Simple state setters
  updateConfig: (newConfig) => set((state) => ({ config: { ...state.config, ...newConfig } })),
  setPhase: (phase) => set({ phase }),
  updateBankroll: (amount) => set((state) => ({ bankroll: state.bankroll + amount })),
  setCoachMessage: (coachMessage) => set({ coachMessage }),
  
  // Game setters that the useBlackjack hook will call
  setShoe: (shoe) => set({ shoe }),
  setDealerHand: (dealerHand) => set({ dealerHand }),
  updateSeat: (seatId, newSeatData) => set((state) => ({
    seats: state.seats.map(s => s.id === seatId ? { ...s, ...newSeatData } : s)
  })),
  addToDiscard: (cards) => set((state) => ({ discard: [...state.discard, ...cards] })),
  
  toggleCountDisplay: () => set((state) => ({ showCountDisplay: !state.showCountDisplay })),
  
  resetSession: () => set((state) => ({ ...initialState, config: state.config, showCountDisplay: state.showCountDisplay }))
}));
