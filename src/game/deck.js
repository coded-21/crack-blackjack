export const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'];
export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

export const createDeck = () => {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank });
    }
  }
  return deck;
};

export const createShoe = (numDecks = 6) => {
  let shoe = [];
  for (let i = 0; i < numDecks; i++) {
    shoe = shoe.concat(createDeck());
  }
  return shoe;
};

// Fisher-Yates shuffle
export const shuffle = (deckArray) => {
  const newArray = [...deckArray];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export const dealCard = (shoe) => {
  if (shoe.length === 0) return { card: null, remainingShoe: [] };
  const newShoe = [...shoe];
  const card = newShoe.shift(); // Deal from the top
  return { card, remainingShoe: newShoe };
};

export const calculateHandValue = (cards) => {
  let value = 0;
  let aces = 0;

  for (const card of cards) {
    if (['J', 'Q', 'K'].includes(card.rank)) {
      value += 10;
    } else if (card.rank === 'A') {
      aces += 1;
      value += 11;
    } else {
      value += parseInt(card.rank, 10);
    }
  }

  // Adjust for soft aces if busting
  while (value > 21 && aces > 0) {
    value -= 10;
    aces -= 1;
  }

  return {
    value,
    isSoft: aces > 0 && value <= 21,
    isBust: value > 21,
    isBlackjack: cards.length === 2 && value === 21
  };
};
