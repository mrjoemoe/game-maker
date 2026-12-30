## ADDED Requirements

### Requirement: Standalone web development
The development server SHALL scan only the mansion HTML entry for dependencies.

#### Scenario: Populated web checkout
- **WHEN** external submodules contain example applications
- **THEN** local play does not attempt to load those examples
