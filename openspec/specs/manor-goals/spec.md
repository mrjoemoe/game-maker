# manor-goals Specification

## Purpose
Define the default solo game where a traveller changes three decades of resident decisions to fulfil a chosen story goal.
## Requirements
### Requirement: Solo deal
The default game SHALL offer three distinct goals from a six-card set, one per resident, including Margaret carrying the Royal invitation in the Grand Hall. Score the outcome after nine decades.
#### Scenario: Arrival
- **WHEN** the named resident carries or wears the specified object in the correct room after the third Future
- **THEN** award the main goal and bonuses, including unspent actions, and offer review

### Requirement: Physical cards
Players SHALL draw three random cards at the beginning of each turn including the opening turn from the current decade's independently shuffled 18-card deck. Each turn grants five actions.
#### Scenario: Revisit
- **WHEN** moving, placing or collecting
- **THEN** charge one action per up to three adjacent doorways, placement or pickup including revisits, enforce three loose objects per room and reject unaffordable actions
#### Scenario: Overflow
- **WHEN** a player holds more than seven
- **THEN** allow drawing, collection, play and free discard but block completion until seven or fewer remain

### Requirement: Resident mats
Six independent residents SHALL start with three innate points in two or three skills each and show three exclusive craftable objects each. Resolve all eligible crafting automatically each decade without project assignment. Their colours SHALL match favourite rooms.
#### Scenario: Contested object
- **WHEN** multiple residents qualify remotely on a shared room die
- **THEN** skip full five-object inventories, favour the favourite and use rotating initiative in dynamic room order
#### Scenario: Cleanup
- **WHEN** the room claims finish
- **THEN** return unclaimed cards to supply while leaving fresh room creations available to collect
#### Scenario: Craft
- **WHEN** skills and supplies qualify for one or more recipes
- **THEN** produce every affordable item immediately without a failure roll, respect exclusive makers and allow pickup and transfer regardless of maker
#### Scenario: Published edition
- **WHEN** a resident studies a higher level volume
- **THEN** advance straight to the printed level that decade and allow writing and crafting with the new skill

### Requirement: Causality
Only the traveller's hand SHALL cross a mansion reset. A decade passes during each resident phase.
#### Scenario: Rewrite
- **WHEN** the Future finishes on turn three or six
- **THEN** reset locations, possessions, learned skills, loose objects, and effects to the initial mansion, retaining the hand, score, goal and historical record without duplicating cards

### Requirement: Accessible learning
The game SHALL provide hover and touch inspection, minimum die thresholds, corner dice, an animated face-down draw pile, paced replay, undo, separate saved walkthroughs, themed mats and a pinnable catalogue.
#### Scenario: Inspection
- **WHEN** viewing odds or resident playback
- **THEN** show the minimum passing face with a plus sign and leave the actual roll in the upper right of each room during playback
#### Scenario: Practice
- **WHEN** a player follows the practice stories
- **THEN** all six goals can be won with ordinary legal actions while preserving a separate normal save
#### Scenario: Working backwards
- **WHEN** inspecting a goal or ingredient
- **THEN** expose skills, sources, location, ownership, ingredients and permitted makers through at most three levels of crafting across 18 shared recipe families and 18 exclusive recipes
#### Scenario: Dealing
- **WHEN** a new turn starts
- **THEN** visibly deal three cards from the matching deck with reduced motion support and never deal again on reload or replay
#### Scenario: Shuffled house
- **WHEN** starting a game
- **THEN** shuffle 16 distinct rooms in a four by four grid and keep a visible traveller marker, location label and in-turn Undo that restores all costs
#### Scenario: Handbook routes
- **WHEN** browsing the handbook
- **THEN** include all skill levels, supplies, modifiers and craftable items with clickable branches, immediate acquisition sources, manual alternatives and current locations
#### Scenario: Live hand
- **WHEN** playing a current published build
- **THEN** show a compact portrait card grid beside the desktop board and offer an explicit refresh when a new build appears without interrupting play
#### Scenario: Manual progression
- **WHEN** acquiring any skill manual
- **THEN** draw only level I primers, require the prior skill and one Writing kit for either higher edition, and show each requirement first with a clickable path back to level I
#### Scenario: Batch exchange
- **WHEN** a traveller spends one action on an exchange at any point in a turn
- **THEN** allow one to three distinct hand cards for the same number of cards in the active deck, at most once that turn, with atomic Undo
#### Scenario: Universal study
- **WHEN** any resident reads a book in any of the six skills
- **THEN** allow progression to level III independent of innate points and use the last book studied that decade to guide publication with a kit

### Requirement: Evaluation
The project SHALL exercise all six goals, twelve independent policies on matching ordinary deals, and isolated touch and desktop play.
#### Scenario: Test campaign
- **WHEN** running the balance suite
- **THEN** report reproducible metrics across at least 10000 deals and detect illegal state
#### Scenario: Improvement rounds
- **WHEN** evaluating a new candidate
- **THEN** compare decisions, outcomes, recovery, skill progression and blind feedback, retain rollback, and verify all six walkthroughs before releasing
#### Scenario: Final confirmation
- **WHEN** the candidate is frozen
- **THEN** compare unseen deals to the baseline and document evidence, missing data and remaining risks
