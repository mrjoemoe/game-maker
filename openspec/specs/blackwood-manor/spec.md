# blackwood-manor Specification

## Purpose
Define a standalone mansion puzzle in which a traveller brings knowledge back across three cycles and watches residents change history.
## Requirements
### Requirement: Solo time loop
A game SHALL allow four actions per turn, advance in fixed Past, Present, Future order for three cycles, and score the final Future only.
#### Scenario: Complete a challenge
- **WHEN** a player finishes turn nine
- **THEN** apply 100 for victory, 20 per bonus and one per unused action, lock actions and offer replay

### Requirement: The house responds
The game SHALL resolve twelve seeded room dice, six residents, guaranteed favourite rooms, per-resident thresholds and explicitly marked presence checks.
#### Scenario: Room roll
- **WHEN** an ordinary learning event in the Library rolls one
- **THEN** Alice can learn from another room and an unprepared resident requiring two cannot

### Requirement: Knowledge and causality
The game SHALL support three levels, research, publication and transcription, protected copies and dependent history changes.
#### Scenario: Change an earlier cause
- **WHEN** an essential earlier learning opportunity is erased
- **THEN** unsupported skills and unprotected dependent creations disappear but a transported edition survives

### Requirement: Illustrated playtest
The game SHALL offer a responsive illustrated board, six resident sheets, inventory, supplies, era views, visible resolution with replay, inspection help and local resume.
#### Scenario: Play without developer controls
- **WHEN** the player uses the normal controls to play each of the four scenarios
- **THEN** each can be won in nine turns and restored on reload

### Requirement: Standalone test discovery
The unit runner SHALL discover tests under the game source directory independently of the external reference tree.

#### Scenario: Populated checkout
- **WHEN** external reference submodules are present
- **THEN** npm test runs the same game suite as a clean checkout

### Requirement: Standalone web development
The development server SHALL scan only the mansion HTML entry for dependencies.

#### Scenario: Populated web checkout
- **WHEN** external submodules contain example applications
- **THEN** local play does not attempt to load those examples

### Requirement: Honest guidance across eras
The game SHALL indicate reserved future slots, warn before invalidating an uncollected publication and offer playable alternatives.
#### Scenario: A full Library in the final Past
- **WHEN** the traveller has the master volume and left the kit behind
- **THEN** the occupied slot is explained and the player can find another room to teach Alice without removing previous lessons

### Requirement: Understandable resolution and review
The game SHALL report meaningful changes from the whole turn and keep inspection, replay and final scoring consistent.
#### Scenario: A quiet Courtyard
- **WHEN** discoveries occur before the last room
- **THEN** finishing playback reports those discoveries and inspection reflects the resolved state
#### Scenario: Reviewing an ending
- **WHEN** a player inspects a different era or replays history
- **THEN** results still describe the final Future and the saved outcome is unchanged

### Requirement: Recovery after a missed opportunity
The game SHALL explain how to clear a blocked project or retry a failed goal, and preserve one copy of each protected book even when removed with a full hand.
#### Scenario: A blocked lens
- **WHEN** Edmund has Optics II and the writing kit still fills the Observatory
- **THEN** guidance identifies the kit to retract before placing the lens
#### Scenario: A full hand
- **WHEN** a protected book returns to supplies
- **THEN** it can be recovered without allowing duplicate transcription
#### Scenario: Too few turns
- **WHEN** the remaining skill levels and project require more turns than remain
- **THEN** the clue explains the timing and the result offers a specific step to try on a replay

### Requirement: Touch play
The game SHALL allow touch-only play in phone portrait and landscape orientations while keeping every room accessible.
#### Scenario: Short phone screen
- **WHEN** the traveller opens the board on a phone with browser controls visible
- **THEN** the hand does not overlap rooms, the menu, hint and end controls have large touch targets, and resident odds can be dismissed by touch
#### Scenario: Phone resume
- **WHEN** a phone browser reloads a turn on the same origin
- **THEN** play can continue by touch to the final score

### Requirement: Private browser access
The deployment SHALL provide a private HTTPS game address through Tailscale Serve and retain the local loopback origin.
#### Scenario: Dedicated game port
- **WHEN** a permitted tailnet browser visits the game on port 8448
- **THEN** the browser receives the game with the same assets as the local origin and other Serve routes are unchanged

### Requirement: Guided practice
The game SHALL offer numbered steps that a player can follow from the first move to the final score for every mystery.
#### Scenario: Complete a practice deal
- **WHEN** a player follows the indicated rooms, cards and end turn controls
- **THEN** each actual move advances the guidance, every turn including deliberate waits is explained, and normal resolution awards a win after the ninth turn
#### Scenario: Inspect, undo and resume
- **WHEN** a player inspects other rooms, cancels, undoes a move or reloads
- **THEN** the instruction and highlight match the next action without skipping steps
#### Scenario: Return to the original game
- **WHEN** a player reads the full walkthrough, enters practice and leaves it
- **THEN** the original game, undo history and scores remain available
