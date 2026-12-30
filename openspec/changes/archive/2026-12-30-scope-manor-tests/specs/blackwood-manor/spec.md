## ADDED Requirements

### Requirement: Standalone test discovery
The unit runner SHALL discover tests under the game source directory independently of the external reference tree.

#### Scenario: Populated checkout
- **WHEN** external reference submodules are present
- **THEN** npm test runs the same game suite as a clean checkout
