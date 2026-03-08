import { calculateHandValue, dealCard } from './deck';

export const runDealerTurn = (shoe, dealerHand, config) => {
  let currentHand = [...dealerHand];
  let currentShoe = [...shoe];
  
  let valueObj = calculateHandValue(currentHand);
  
  while (true) {
    // Dealer busts
    if (valueObj.isBust) break;
    
    // Dealer stands on 17+
    if (valueObj.value >= 17) {
      // H17 rule: Dealer hits on soft 17.
      // So if value == 17 AND isSoft AND config.h17 is true, dealer hits.
      if (valueObj.value === 17 && valueObj.isSoft && config.h17) {
        // Dealer hits
      } else {
        break; // Dealer stands
      }
    }

    // Dealer hits
    const { card, remainingShoe } = dealCard(currentShoe);
    if (!card) break; // Out of cards (shouldn't happen with proper shoe checking, but just in case)
    
    currentHand.push(card);
    currentShoe = remainingShoe;
    valueObj = calculateHandValue(currentHand);
  }

  return { finalDealerHand: currentHand, remainingShoe: currentShoe };
};
