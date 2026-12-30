## ADDED Requirements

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
