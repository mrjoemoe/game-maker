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
