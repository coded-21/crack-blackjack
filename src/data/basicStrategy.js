// Basic Strategy for 6-deck, H17, DAS, Late Surrender.
// H = Hit, S = Stand, D = Double/Hit, Ds = Double/Stand, P = Split, Ph = Split/Hit, R = Surrender/Hit, Rs = Surrender/Stand

// Helper to normalize player's hard total or soft total
const getSoftAction = (playerTotal, dealerVal) => {
  // Columns: 2, 3, 4, 5, 6, 7, 8, 9, 10, A
  const table = {
    13: ['H', 'H', 'H', 'D', 'D', 'H', 'H', 'H', 'H', 'H'],
    14: ['H', 'H', 'H', 'D', 'D', 'H', 'H', 'H', 'H', 'H'],
    15: ['H', 'H', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H'],
    16: ['H', 'H', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H'],
    17: ['H', 'D', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H'],
    18: ['Ds', 'Ds', 'Ds', 'Ds', 'Ds', 'S', 'S', 'H', 'H', 'H'],
    19: ['S', 'S', 'S', 'S', 'Ds', 'S', 'S', 'S', 'S', 'S'],
    20: ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'],
  };
  return table[playerTotal] ? table[playerTotal][dealerVal - 2] : 'S';
};

const getHardAction = (playerTotal, dealerVal) => {
  if (playerTotal <= 8) return 'H';
  if (playerTotal >= 17) return 'S';
  
  const table = {
    9:  ['H', 'D', 'D', 'D', 'D', 'H', 'H', 'H', 'H', 'H'],
    10: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H', 'H'],
    11: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H'],
    12: ['H', 'H', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H'],
    13: ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H'],
    14: ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'H', 'H'],
    15: ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'H', 'R', 'H'], // R indicates Surrender vs 10
    16: ['S', 'S', 'S', 'S', 'S', 'H', 'H', 'R', 'R', 'R'], // R indicates Surrender vs 9, 10, A
  };
  return table[playerTotal] ? table[playerTotal][dealerVal - 2] : (playerTotal >= 17 ? 'S' : 'H');
};

const getPairAction = (pairVal, dealerVal) => {
  // pairVal is the value of a single card (2-11)
  const table = {
    2:  ['Ph', 'Ph', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H'],
    3:  ['Ph', 'Ph', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H'],
    4:  ['H', 'H', 'H', 'Ph', 'Ph', 'H', 'H', 'H', 'H', 'H'],
    5:  ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'H', 'H'], // Never split 5s
    6:  ['Ph', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H', 'H'],
    7:  ['P', 'P', 'P', 'P', 'P', 'P', 'H', 'H', 'H', 'H'],
    8:  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'R'], // Split 8s, Surrender vs A
    9:  ['P', 'P', 'P', 'P', 'P', 'S', 'P', 'P', 'S', 'S'],
    10: ['S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S', 'S'],
    11: ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'], // Aces
  };
  return table[pairVal][dealerVal - 2];
};

export const getDealerVal = (dealerUpcard) => {
  if (['J', 'Q', 'K'].includes(dealerUpcard.rank)) return 10;
  if (dealerUpcard.rank === 'A') return 11;
  return parseInt(dealerUpcard.rank, 10);
};

// allowedActions = { hit: bool, stand: bool, double: bool, split: bool, surrender: bool }
export const getBasicStrategyAction = (handInfo, dealerUpcard, allowedActions) => {
  // handInfo = { value, isSoft, isPair, pairVal }
  const dVal = getDealerVal(dealerUpcard);
  let bestAction = 'S'; // fallback

  if (handInfo.isPair) {
     bestAction = getPairAction(handInfo.pairVal, dVal);
  } else if (handInfo.isSoft) {
     bestAction = getSoftAction(handInfo.value, dVal);
  } else {
     bestAction = getHardAction(handInfo.value, dVal);
  }

  // Map strategy table codes (H, S, D, Ds, P, Ph, R, Rs) to actual allowed actions
  switch (bestAction) {
    case 'H':
      return 'HIT';
    case 'S':
      return 'STAND';
    case 'D':
      return allowedActions.double ? 'DOUBLE' : 'HIT';
    case 'Ds':
      return allowedActions.double ? 'DOUBLE' : 'STAND';
    case 'P':
      return allowedActions.split ? 'SPLIT' : getBasicStrategyAction({...handInfo, isPair: false}, dealerUpcard, allowedActions); // fallback as hard/soft
    case 'Ph':
      return allowedActions.split ? 'SPLIT' : 'HIT';
    case 'R':
      return allowedActions.surrender ? 'SURRENDER' : 'HIT';
    case 'Rs':
      return allowedActions.surrender ? 'SURRENDER' : 'STAND';
    default:
      return 'STAND';
  }
};
