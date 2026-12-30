## ADDED Requirements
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
