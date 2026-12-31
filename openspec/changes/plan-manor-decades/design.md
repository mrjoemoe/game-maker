## Context
The latest choices supersede the previous deck sizes, routes, action counters and progress across loops.
## Goals / Non-Goals
Keep play independent of the resident turn, with random decade draws and optional guided practice. The catalogue supports planning without assigning a job.
## Decisions
- The catalogue owns the six base profiles, 54 deck cards, 36 recipes, six goals and item destinations. Each recipe has required skill levels, consumed inputs, optional retained tools, a possible exclusive maker and at most three crafting levels. Authored volumes count as objects.
- The resolver owns the five-action pool. Pay per move of up to three doors, placement and collection. Separate free hand management from placements. Keep a once-per-turn optional pre-play exchange with the active supply to recover from random shortages. Shuffle independently of goal. Keep the cap at seven at turn end and rooms at three loose cards.
- Resolve all matching creations automatically with deterministic precedence for competing inputs and no failure outcome. Crafted objects in a room or on a resident can be collected by visiting their location. Preserve the remote claim and one shared d6 per room. A roll for quality never prevents creation. Study jumps to the printed level.
- Reset all mansion state after turns three and six. Only hand cards and their qualities cross, score, history, planning notes and the chosen goal are records. Restore three innate points per resident. Replenish physical decks without duplicating carried cards.
- The catalogue and mat views show expandable, pinnable requirements, current owners, skill gaps, locations, era sources and maker restrictions. Keep ordinary play free of solutions. The separate practice routes use the public rules with reproducible shuffles. Present a numbered shared die in each room corner, minimum thresholds with plus signs, names, themed mats and a face-down three-card deal with reduced motion.
- Use existing React and browser capabilities. Version the changed saves. Adapt superseded tests to the approved replacements and keep regression checks for unaffected behaviour.
## Risks / Trade-offs
Unrestricted random draws need an intentional recovery option. Test supply conservation and full resets across a large seed sample. Limit tree depth and require consumption to prevent loops. Check mobile scrolling, room labels and reduced motion.
## Player movement revision
The operator changed the house to 16 rooms during design. A fresh seed shuffles the 4 by 4 grid. Use its orthogonal paths for the traveller, residents, claims and guides. Crossing one to three doors costs one action. Show the full cost of longer walks. Restore the player location and action budget on Undo.
