# Independent playtest protocol

Use a fresh browser profile and one assigned viewport. Play from the visible UI. Do not read source, app state, saved data, reports, tests or external walkthroughs. The in-game handbook is allowed. Deal again only to get the assigned story, never to replace an awkward opening. Choose a story freely for the open trial. Use a new tester for each blind trial. Count any returning tester separately.

Before acting, record the goal, why you care and your intended route. Before resolution, predict a claim, a learning or crafting event and a movement. Then record the actual results and explanations. Attempt nine turns. Record an abandonment honestly. What were the best and worst moments? Would you choose another game? Why? What would you change?

Store one JSON object in each file. Use null for unattempted tasks or unobserved times. Timings are real elapsed seconds, including tool overhead. All ratings are on a five-point scale from terrible to excellent. Do not tell testers the targets or other results. Give a separate reviewer the narrative fields alone before computing aggregate ratings.

```json
{
  "name": "participant-code",
  "story": "",
  "mode": "",
  "viewport": "",
  "result": "win/loss/abandoned",
  "points": 0,
  "turns": 0,
  "start": "",
  "route": "",
  "predictions": [{"expected":"","actual":"","explanation":"","understood":true}],
  "planning": [true,true,true,true,true],
  "tasks": [true,true,true,true,true,true,true,true,true,true,true,true],
  "adminTurns": 0,
  "ratings": {"fun":1,"replay":1,"satisfaction":1,"curiosity":1,"investment":1,"choice":1,"personality":1},
  "again": false,
  "high": "",
  "low": "",
  "improve": "",
  "deviceIssues": "",
  "durationSeconds": null,
  "firstActionSeconds": null,
  "lookupSeconds": null
}
```

The five planning checks are the objective, maker, necessary skill, exact supply origin and timing across resets. The twelve tasks are finding yourself, understanding movement, finding the action count, inspecting inventory, predicting a claim, finding an ingredient, tracing three recipe steps, explaining publication, exchanging, undoing a move, explaining a rewind and reviewing an event. Count waiting and housekeeping-only turns separately.

The baseline and confirmation profiles cover Alice on 390×844, Edmund on 1440×900, Margaret on 1366×768, guided Thomas on 375×667, Clara on 768×1024, Henry on 1920×1080, open play on 430×932 and guided Margaret on 844×390. Agent ratings are proxies. Use the same protocol with people before treating enjoyment scores as player research.
