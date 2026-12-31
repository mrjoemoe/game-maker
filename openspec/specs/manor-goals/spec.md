# manor-goals Specification

## Purpose
Define the default solo game where a traveller changes three decades of resident decisions to fulfil a chosen story goal.
## Requirements
### Requirement: Solo deal
The default game SHALL offer three distinct attainable goals from 48 and score possession and location after nine alternating player and resident phases.
#### Scenario: Arrival
- **WHEN** the named resident carries or wears the specified difficult object in the specified room after the third Future
- **THEN** award 100 plus applicable bonuses and unused placements and offer review

### Requirement: Physical cards
Players SHALL start with three cards, draw two from the active decade at each later turn, move up to three doors, play once per distinct room up to three times before bonuses and be allowed to discard down to seven.
#### Scenario: Revisit
- **WHEN** a player returns to the starting room after playing there
- **THEN** require a special ability for another placement and enforce the three object limit
#### Scenario: Overflow
- **WHEN** a player holds more than seven
- **THEN** allow drawing, collection, play and discard but block completion until seven or fewer remain

### Requirement: Resident mats
The game SHALL show six independent residents, modifiers, room odds, five-object inventory limits and visible dynamic room and resident order. All six can qualify remotely on each shared room die. The traveller cannot assign objects or tasks.
#### Scenario: Contested object
- **WHEN** multiple residents meet the threshold
- **THEN** a qualifying favourite with space wins first, otherwise use rotating resident order, regardless of previous wins this phase
#### Scenario: Cleanup
- **WHEN** all claims and retention checks finish
- **THEN** return unclaimed cards to supply before the final production step
#### Scenario: Craft
- **WHEN** a resident has the required skills and supplies
- **THEN** autonomously attempt the matching recipe, preserve inputs on failure and deliver successful output to its specified inventory or room
#### Scenario: Published edition
- **WHEN** a resident writes a manual
- **THEN** place it in their favourite room for the traveller to visit and collect before carrying it back

### Requirement: Causality
The game SHALL propagate resident gains forward and carry only player hand cards back.
#### Scenario: Rewrite
- **WHEN** a confirmed rewrite erases learning
- **THEN** remove dependent skills and products, preserving transported copies

### Requirement: Accessible learning
The game SHALL provide hover and touch inspection, a read-only resident handbook, visible room rolls, paced replay, undo, saved walkthroughs, player and resident mats, odds and a card browser.
#### Scenario: Inspection
- **WHEN** inspecting a room before or during the resident phase
- **THEN** hovering shows residents and clicking shows its cards even at a distance, with dice remaining visible across the phase
#### Scenario: Practice
- **WHEN** a player follows each of four guided deals through nine turns
- **THEN** they can win with ordinary actions and return to a separate normal save

### Requirement: Evaluation
The project SHALL exercise all goals, diverse policies and touch play.
#### Scenario: Test campaign
- **WHEN** running the balance suite
- **THEN** report reproducible metrics across at least 10000 deals and detect illegal state
