# Replay the solo assessment

Use Node 22 and run `npm ci` in the game repository. All commands work with isolated local files. Profiles belong to Playwright, and no player save is needed. Start with quick mode, then keep each campaign in its own output directory.

```sh
npm test
npm run balance -- --quick --output assessment-results/quick
npm run balance -- --development --output assessment-results/dev
npm run balance -- --full --output assessment-results/final
npx tsx scripts/evidence.ts assessment-results/final
npx tsx scripts/recipes.ts assessment-results/final
npx tsx scripts/assess.ts assessment-results/final assessment-results/panel/*.json
npm run balance -- --replay 0,8280,Adaptive
```

Use one JSON report per participant as defined by the panel protocol. Omit the panel arguments to see the mechanical subtotal and explicitly unscored evidence. When comparing releases, run each with the evaluator and game from that checkout. The original mechanics are at c486c36 with the paired simulator. To reproduce the additional post-game analysis there, copy scripts/evidence.ts, scripts/assess.ts, scripts/assessment/score.ts and scripts/assessment/scenarios.ts into that checkout. Example comparison commands follow.

```sh
npm run balance -- --compare assessment-results/base/balance.json --with assessment-results/final/balance.json
npx tsx scripts/report.ts assessment-results/base assessment-results/final assessment-results/atlas.html
npm run balance -- --holdout --output assessment-results/confirmation
```

The atlas needs the two summaries, final evidence and verified recipes. The first confirmation used seed 360. That holdout is now public. Use a fresh, precommitted seed for a future blind campaign. Run browser checks against a production build using a loopback server. Chromium and WebKit must be installed. WEBKIT_EXECUTABLE can optionally point at a local launcher.

```sh
npm run e2e -- --workers=5
node scripts/devices.mjs http://127.0.0.1:5173/ assessment-results/screens
node scripts/walkthroughs.mjs http://127.0.0.1:5173/ assessment-results/hosted
```

## What is held constant

The primary unit is a deal with an actual offered goal. For each of six goals the generator walks a fixed permutation, taking the next normal offer containing the requested goal. It never checks the solution, inventory, room layout or rolls. Quick uses 20 deals per goal, development 200, full 1,680 and confirmation 500. Quick and development overlap full. Confirmation uses a separate range. Compare exactly paired deals and avoid treating correlated strategies or retries as independent samples.

Policies share a legal-action builder. Random and Beginner are weak controls. Collector saves supplies. Librarian and Traveller can involve a second author. Engineer prioritizes ingredients. Social tries favourable checks. Opportunist tries early finishes. Cautious plans safety. Speedrunner saves walking. Fixed follows the calendar. Adaptive reacts to visible inventory, layout, skill and delivery gaps at the start of each player turn. It has catalogue knowledge, including exact Exchange availability. It cannot inspect future rolls, draw order or the game seed. These are heuristics with shared limitations. They do not model ordinary human proficiency.

The twelve interventions alter one behaviour at a time, including carrying, inviting, trading, using modifiers and waiting. A thirteenth matched run uses the fixed policy with the same missed second turn. The delay metric uses all deals as a conservative denominator. It understates recovery among only those proven recoverable. The tactical search is separate and never changed the measured win rate.

## Inspect a result

* summary.json has the per-policy and per-goal outcomes, paired contrasts and frequent routes. A route records cycle, zero-based maker and product. It can distinguish additional crafts and repeated publications even if they were unnecessary. Filtered route counts use a minimum of two or 1% of deals per goal across policies, whichever is larger.
* balance.json includes every policy row. The trace shards store complete action sequences and event summaries as gzipped newline-delimited JSON. part files retain paired intervention outcomes. The default uses six processes, configurable with BELL_WORKERS.
* evidence.json comes from independently replaying every ordinary action. It records per-turn actions, physical card use, crafting, room distances and missing conditions. witnesses.json holds alternate legal action sequences on unresolved deals. The search keeps the adaptive first six turns, then varies invitation timing, a note, action order and ingredient order. This is a retrospective existence test with up to 24 attempts. A miss is unresolved. The remaining fraction bounds the possible impossible fraction on this sample only.
* recipes.json supplies a verified example for each catalogue output. If none of the ordinary players made something, a targeted run searches up to 300 offered deals. The examples establish existence, not minimal time, a likely result or a winning goal. scenarios.ts also checks recipes on controlled mats with minimum prerequisites. Synthetic states do not enter the ordinary cohort.
* assessment.json stores the rubric, scenario probes and raw panel observations. The lower bound gives missing evidence no points. The recorded late failure bound concerns plans already satisfying both checks immediately before final resolution. It does not bound every strategy relying on last-turn movement. A contested claim only means two or more passed, including guaranteed favourites. An opportunity is a collectible off-route creation before a rewind, even if never used. Neither statistic alone establishes meaningful choice.
* Confidence intervals on individual win rates use Wilson bounds. Paired differences use a normal approximation on the deal-level differences. These characterize the particular simulation, strategy and deterministic population. Panel ratings are descriptive only.
