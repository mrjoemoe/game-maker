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
Players SHALL refill up to five from three decade decks, move up to three doors and play once per distinct room up to three times before bonuses.
#### Scenario: Revisit
- **WHEN** a player returns to the starting room after playing there
- **THEN** require a special ability for another placement and enforce the three object limit

### Requirement: Resident mats
The game SHALL show six residents, changing thresholds, skills, modifiers, projects and inventories, resolve movement and one shared die per room, and allow remote activity except explicit presence events.
#### Scenario: Cleanup
- **WHEN** the residents finish their claims, work and retention checks
- **THEN** report the owners and return all unclaimed objects to supply
#### Scenario: Craft
- **WHEN** a resident with the skill, tool and material attempts a plan
- **THEN** roll for failure, imperfect, ordinary or perfect output and retain ingredients on failure

### Requirement: Causality
The game SHALL propagate resident gains forward and carry only player hand cards back.
#### Scenario: Rewrite
- **WHEN** a confirmed rewrite erases learning
- **THEN** remove dependent skills and products, preserving transported copies

### Requirement: Accessible learning
The game SHALL provide a card browser, coloured illustrated rooms, player and resident mats, odds, replay, undo, touch controls and saved walkthroughs.
#### Scenario: Practice
- **WHEN** a player follows each of four guided deals through nine turns
- **THEN** they can win with ordinary actions and return to a separate normal save

### Requirement: Evaluation
The project SHALL exercise all goals, diverse policies and touch play.
#### Scenario: Test campaign
- **WHEN** running the balance suite
- **THEN** report reproducible metrics across at least 10000 deals and detect illegal state
