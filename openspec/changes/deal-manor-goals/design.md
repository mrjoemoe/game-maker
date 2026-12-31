## Context
The solo UI currently couples one card per name to one of four fixed routes.
## Goals / Non-Goals
Create a deterministic, replayable tabletop puzzle and measure it. Keep multiplayer seats possible. No accounts or online synchronization.
## Decisions
src/manor holds catalogue metadata, rules, walkthrough planning and components. Card instances have separate identity, a native pile, ownership and dependencies. Game state includes players, era projections, draw piles, six residents, actions and logs. A pure action transition handles legality and a seeded resolver produces replay events. Forward changes update later projections. A copy in hand at a boundary is independent. Goals are dealt against verified routes. React renders the same actions for practice and normal play with independent storage. Use existing Playwright and install fast-check as a test package. Test simulation policies use ordinary actions. Preserve old tests at the classic address.
## Risks / Trade-offs
Avoid impossible deals by testing the same route used for guidance. Show rolls and acquisitions separately from location checks. Retain recovery options and show consequences before a rewrite. Bound board density on phones with sheets.
