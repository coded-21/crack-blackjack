// Game Phases
export const GAME_PHASES = {
  BETTING: 'BETTING',
  DEALING: 'DEALING',
  PLAYER_TURN: 'PLAYER_TURN',
  DEALER_TURN: 'DEALER_TURN',
  RESOLUTION: 'RESOLUTION',
};

// Hand Statuses
export const HAND_STATUS = {
  IDLE: 'IDLE', // Not active yet
  ACTIVE: 'ACTIVE', // Currently playing
  STANDING: 'STANDING', // Player stood
  BUSTED: 'BUSTED', // Hand value > 21
  BLACKJACK: 'BLACKJACK', // Initial 2 cards 21
  SURRENDERED: 'SURRENDERED', // Player surrendered
  DOUBLED: 'DOUBLED', // Player doubled down (usually gets 1 card then stands)
};

export const createInitialHand = () => ({
  cards: [],
  bet: 0,
  status: HAND_STATUS.IDLE,
  isDoubled: false,
  isSplit: false,
});
