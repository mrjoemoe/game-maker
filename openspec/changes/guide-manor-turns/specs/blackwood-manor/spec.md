## ADDED Requirements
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
