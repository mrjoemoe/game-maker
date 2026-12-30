## Context
Replace the platform with a single TypeScript app. Keep the external references separate from production. Archive previous requirements as history.
## Goals / Non-Goals
Support a whole solo playthrough, future multiple player records, four authored challenges and local replay. Defer networking.
## Decisions
- src/game.ts owns validated commands, a player list, room slots, card identity, deterministic d6 and a forward history calculation. A collected future edition has its own protected identity. Skill provenance invalidates downstream products when an intervention is rewritten. Each active room checks a shared roll against the six thresholds. Use a snapshot for prerequisites.
- src/content.ts owns the room matrix, recipes, events and scoring goals. Browser saves contain seed, actions and playback records. Stage resolution independently of playback speed.
- React and SVG/CSS present room art, cards, portraits, era comparisons, odds, action costs and inspection. Use npm for Floating UI, Playwright, local fonts and icons. Bind Docker to loopback.
## Risks / Trade-offs
Prevent unwinnable runs through deterministic setup paths and preparation. Test all scenarios by executing ordinary commands, including a range of seeds. Keep manual undo within the current turn.
## Migration Plan
Keep the last platform revision in Git. Replace its launch contract with ./dev.sh up and document it.
