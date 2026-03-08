Blackjack Basic Strategy & Card Counting Trainer — Implementation Plan
Overview & Tech Stack
Recommended stack: Single-file React + Tailwind (artifact-compatible) or a multi-file Vite + React project for production. Given the complexity, a Vite + React project is recommended for maintainability.
Aesthetic direction: Casino noir — deep green felt, gold accents, aged card textures, smooth dealing animations that mirror real table speed (~1.5–2s per card).

Phase 1: Project Scaffold & Core Data Layer
Step 1.1 — Project Setup

Initialize Vite + React project
Install dependencies: tailwindcss, framer-motion (card animations), zustand (state management)
Set up folder structure:

  /src
    /components   (UI components)
    /game         (pure game logic, no UI)
    /store        (zustand state)
    /hooks        (custom hooks)
    /data         (strategy tables)
Step 1.2 — Deck & Shoe Engine (/game/deck.js)

createDeck() — generates a standard 52-card deck with suits and values
createShoe(numDecks) — concatenates N decks
shuffle(shoe) — Fisher-Yates shuffle
dealCard(shoe) — pops card from shoe, returns card + remaining shoe
calculateHandValue(cards) — correctly handles soft/hard Ace values (returns { value, isSoft, isBust })
penetration — track how deep into the shoe we are (for cut card placement at ~75%)

✅ Checkpoint 1.2: Unit test calculateHandValue with: [A, 5] → soft 16, [A, 5, 10] → hard 16, [A, A] → soft 12, [10, 10] → hard 20, [A, A, A] → hard 13.

Step 1.3 — Card Counting Engine (/game/counting.js)

Hi-Lo system: 2–6 = +1, 7–9 = 0, 10–A = -1
getRunningCount(dealtCards) — sum of all card values dealt
getTrueCount(runningCount, decksRemaining) — runningCount / decksRemaining
getDecksRemaining(shoe) — shoe.length / 52
Count is tracked internally always; display is toggled by player preference

✅ Checkpoint 1.3: Verify: deal a full deck, running count should always net to 0.

Phase 2: Game Rules & Basic Strategy Engine
Step 2.1 — Game State Machine (/game/gameState.js)
Define clear game phases as a finite state machine:
BETTING → DEALING → PLAYER_TURN → [SPLIT_TURN] → DEALER_TURN → RESOLUTION → BETTING

Each player position has its own hand state: { cards, bet, status, isDoubled, isSplit }
status can be: idle | active | standing | busted | blackjack | surrendered | doubled
Support multiple player positions (1–7 seats)
Human player can occupy 1–3 seats simultaneously

Step 2.2 — Action Validation (/game/actions.js)
For each action, define exact validity rules:

Hit: Always available unless standing/busted/surrendered
Stand: Always available
Double Down: Only on first two cards; some rule variants restrict to 9/10/11 only — make this a configurable rule
Split: Exactly two cards of equal rank; limit to 3 re-splits (4 hands max); Aces get only one card each after split
Surrender: Only on initial two cards, before any other action; late surrender only
Insurance: When dealer shows Ace, offer insurance bet at 2:1

✅ Checkpoint 2.2: Build a test harness that exercises every edge case — split Aces, double after split, re-split, surrender after dealer peeks for blackjack.

Step 2.3 — Basic Strategy Tables (/data/basicStrategy.js)
Encode the complete basic strategy matrix as lookup tables:
Three tables needed:

Hard totals (player hard 5–21 vs dealer 2–A)
Soft totals (player soft 13–21 vs dealer 2–A)
Pairs (player pair 2–A vs dealer 2–A)

Actions encoded as: H (hit), S (stand), D (double/hit if not allowed), Ds (double/stand if not allowed), P (split), Ph (split/hit if not allowed), R (surrender/hit if not allowed), Rs (surrender/stand if not allowed)
getBasicStrategyAction(playerHand, dealerUpcard, allowedActions) — returns the optimal action given current game state and which actions are currently valid.
✅ Checkpoint 2.3: Cross-reference your tables against a published basic strategy card (Wizard of Odds 6-deck, H17 is a common standard). Test 20+ specific scenarios manually.

Step 2.4 — Dealer Logic (/game/dealer.js)

Dealer hits on soft 17 (H17) — make this a configurable rule toggle
Dealer peeks for blackjack when showing 10 or Ace
runDealerTurn(shoe, dealerHand) — returns final dealer hand
Dealer actions are automatic (no player input)


Step 2.5 — Payout & Resolution (/game/resolution.js)

Blackjack pays 3:2 (make configurable — some tables are 6:5)
Insurance pays 2:1
Push returns bet
Surrender returns half bet
resolveHand(playerHand, dealerHand, bet) → returns { outcome, payout, message }

✅ Checkpoint 2.5: Test all resolution outcomes: player BJ vs dealer non-BJ, both BJ (push), dealer BJ vs player non-BJ, player bust, dealer bust, higher hand wins, equal hand push.

Phase 3: Evaluation & Coaching System
Step 3.1 — Mistake Tracker (/game/evaluator.js)
After every player decision:

Compare player's action to getBasicStrategyAction()
If different, record: { hand, dealerUpcard, playerAction, correctAction, countContext }
Calculate session stats: correctDecisions / totalDecisions * 100
Categorize errors by type (e.g., "Should have doubled", "Should have split")

Step 3.2 — Count Accuracy Evaluator

After each hand, if count display is hidden, optionally prompt player to input their running/true count
Compare to internal count; record accuracy
Track count drift over session

Step 3.3 — Feedback System

Immediate feedback mode: Flash correct action after each mistake (optional toggle — disable for exam mode)
Session summary: End-of-session report showing strategy accuracy %, count accuracy %, most common mistakes, hands played
Color-coded decision history log

✅ Checkpoint 3.3: Simulate 100 hands with a bot making random decisions; confirm evaluator correctly flags every deviation.

Phase 4: CPU Player Logic
Step 4.1 — CPU Players (/game/cpuPlayer.js)

CPU players always play basic strategy (they are not there to teach, just fill seats)
CPU decisions should have a short delay (0.5–1s) to simulate human thinking
CPU players have fixed bets (no counting behavior)
CPUs are visually present on the table but their internal logic is simple


Phase 5: UI Components
Step 5.1 — Table Layout (/components/Table.jsx)
Top-down casino table view:

Felt green background with card position zones
Dealer zone at top center
CPU player zones arranged in arc
Human player zone(s) at bottom (highlighted)
Shoe/discard tray visualization on sides
Chip stack and bet zone per seat

Step 5.2 — Card Component (/components/Card.jsx)

Face-up and face-down states
Smooth deal animation: card slides from shoe position to hand position (framer-motion layoutId for positional animation)
Realistic deal timing: ~400ms per card with slight stagger
Card flip animation for dealer's hole card reveal
Standard card faces (either CSS-drawn or SVG)

Step 5.3 — Action Bar (/components/ActionBar.jsx)

Hit / Stand / Double / Split / Surrender buttons
Buttons dynamically enable/disable based on getValidActions(hand)
Surrender button visually distinct (different color/position) to avoid accidental clicks
Keyboard shortcuts: H / S / D / P / R

Step 5.4 — Betting Interface (/components/BettingPanel.jsx)

Chip denominations: $5, $25, $100, $500
Click chips to add to bet; click bet to remove chips
"Repeat Bet" and "Clear Bet" buttons
Bankroll display
Multi-seat betting: allow player to activate up to 3 positions

Step 5.5 — Count Display (/components/CountDisplay.jsx)

Toggle button: "Show Count / Hide Count"
When shown: Running Count + True Count + Decks Remaining
Visual indicator: color shifts green (positive) → neutral → red (negative)
Optional: "Guess the Count" prompt mode for practice

Step 5.6 — Settings Panel (/components/SettingsPanel.jsx)

Shoe size: 1 / 2 / 4 / 6 / 8 decks
Number of CPU players: 0–5
Deal speed: Slow / Normal / Fast
Rules toggles: H17/S17, DAS (double after split), Surrender allowed, Blackjack pays 3:2 or 6:5
Feedback mode: Instant / End of Hand / Off (Exam Mode)

Step 5.7 — Coaching Overlay (/components/CoachOverlay.jsx)

After a mistake (in feedback mode): small toast/banner showing "Basic strategy: Double Down"
Optionally show the full strategy card as a reference sidebar
Session stats drawer: accessible at any time

✅ Checkpoint 5.7: Manual playtesting — deal 20 hands, verify: all buttons appear/disappear correctly, animations don't break on split hands, count updates after every card, feedback appears only when enabled.

Phase 6: Game Loop Integration
Step 6.1 — Main Game Hook (/hooks/useBlackjack.js)
Single hook that ties together all game modules:
useBlackjack() returns:
  { gameState, shoe, count, seats, actions: { hit, stand, double, split, surrender, placeBet, dealHand } }

All state lives in Zustand store
Actions dispatch through the state machine
Animations triggered by state transitions (not imperative calls)

Step 6.2 — Animation Sequencing
Dealing sequence must mirror real casino timing:

Player card 1 dealt (all seats, left to right) — 400ms apart
Dealer card 1 dealt face up
Player card 2 dealt (all seats, left to right)
Dealer card 2 dealt face down
Check for dealer Ace → offer insurance
Dealer peeks (animation: brief card lift) → if BJ, reveal immediately
Player turns proceed left to right

✅ Checkpoint 6.2: Watch 10 full deals. Timing should feel indistinguishable from a real table. No cards should appear instantaneously.

Phase 7: Polish & Testing
Step 7.1 — Edge Cases to Explicitly Test

 Player splits Aces, gets another Ace — can they re-split? (rules vary — follow configured rule)
 Player doubles down and busts — still loses double bet
 Dealer has blackjack — all non-blackjack hands lose immediately (no playing out)
 Player has blackjack at a split hand — pays even money, not 3:2
 Insurance when player also has blackjack — net zero outcome
 Shoe reaches cut card mid-hand — finish hand, then reshuffle
 Player bankroll hits $0 — prompt to reload
 True count calculation with < 1 deck remaining

Step 7.2 — Performance

Shuffle of 8-deck shoe should be imperceptible (<16ms)
No state updates should cause full re-renders of the table — memoize card/seat components

Step 7.3 — Session Persistence

Save bankroll and session stats to localStorage
Restore on reload so players can continue sessions


Deliverable Summary
PhaseDeliverableEst. Complexity1Deck/shoe/counting engineLow2Rules, strategy tables, dealer logicHigh3Evaluation & coaching systemMedium4CPU player logicLow5All UI componentsHigh6Game loop & animation sequencingHigh7Edge case testing & polishMedium

Key Decisions to Confirm Before Build Starts

Rule set: 6-deck, H17, DAS, late surrender, BJ pays 3:2 as default? Or fully configurable from day one?
Art style: CSS-drawn cards vs SVG card library vs image assets?
Deployment target: Static hosting (Netlify/Vercel) or needs a backend?
Exam mode: Should there be a formal "test" mode that grades the player on N hands and produces a printable score report?
Mobile support: Table layout is complex — phone-first, tablet-first, or desktop only?