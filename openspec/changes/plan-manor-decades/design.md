## Context
The latest choices supersede the previous deck sizes, routes, action counters and progress across loops.
## Goals / Non-Goals
Keep play independent of the resident turn, with random decade draws and optional guided practice. The catalogue supports planning without assigning a job.
## Decisions
- The catalogue owns the six base profiles, 54 deck cards, 42 craftable outputs, six goals and item destinations. Each recipe has required skill levels, consumed inputs, optional retained tools, a possible exclusive maker and at most three crafting levels. Authored volumes count as objects.
- The resolver owns the five-action pool. Pay per move of up to three doors, placement and collection. Separate free hand management from placements. Allow one action per turn to exchange up to three cards with the active supply to recover from random shortages. Shuffle independently of goal. Keep the cap at seven at turn end and rooms at three loose cards.
- Resolve all matching creations automatically with deterministic precedence for competing inputs and no failure outcome. Crafted objects in a room or on a resident can be collected by visiting their location. Preserve the remote claim and one shared d6 per room. A roll for quality never prevents creation. Study jumps to the printed level.
- Reset all mansion state after turns three and six. Only hand cards and their qualities cross, score, history, planning notes and the chosen goal are records. Restore three innate points per resident. Replenish physical decks without duplicating carried cards.
- The catalogue and mat views show expandable, pinnable requirements, current owners, skill gaps, locations, era sources and maker restrictions. Keep ordinary play free of solutions. The separate practice routes use the public rules with reproducible shuffles. Present a numbered shared die in each room corner, minimum thresholds with plus signs, names, themed mats and a face-down three-card deal with reduced motion.
- Use existing React and browser capabilities. Version the changed saves. Adapt superseded tests to the approved replacements and keep regression checks for unaffected behaviour.
## Risks / Trade-offs
Unrestricted random draws need an intentional recovery option. Test supply conservation and full resets across a large seed sample. Limit tree depth and require consumption to prevent loops. Check mobile scrolling, room labels and reduced motion.
## Player movement revision
The operator changed the house to 16 rooms during design. A fresh seed shuffles the 4 by 4 grid. Use its orthogonal paths for the traveller, residents, claims and guides. Crossing one to three doors costs one action. Show the full cost of longer walks. Restore the player location and action budget on Undo.
## Feedback during play
Keep all supplies and all eighteen skill levels in the handbook. Show direct draw and exchange routes by era, ingredients, tools, skill shortcuts, alternative publications, locations and favourite rooms. Preserve recipe context while opening branches. Use a portrait card grid on desktop with an overflow row on small phones. Publish new build assets before switching the served index and check for a fresh entry point on active HTTPS pages. The player chooses when to refresh. Use short mechanical checks and focused browser checks for immediate feedback as requested.
## Manual and exchange revision
Each of the six shared manual families has two craftable editions. Only level I primers are in decks. Keep the other twelve shared and eighteen exclusive recipes, for 42 individual outputs. Replace advanced volume slots with supply cards and spread Writing kits across the decades. Show the exact prerequisite before the route and use favourite rooms for examples. Replace the initial free trade with a once-per-turn action exchanging one to three distinct cards with the active deck. A new save version isolates incompatible inventories.

Every resident can study any skill to III. A book studied this decade takes priority over the author’s speciality and guides the next edition when they have a kit. Test all 36 resident and skill pairs.
