# Solo assessment · December 31, 2026

The [current assessment](ASSESSMENT.md) covers paired simulations, browser campaigns, independent feedback and the subsequent releases. Entries below describe earlier versions and their results. For reproducible commands see the [evaluation guide](scripts/assessment/README.md).

# Earlier deck revision · December 31, 2026

The short feedback pass covered six nine-turn practice wins in a phone viewport with mid-game reload, all 36 resident and skill combinations, book publication, a three-card exchange with Undo, the 16 dice, a standalone offline launch and connected handbook routes. On the private site, 390 and 1366 pixel Chromium viewports verified the path from Carpentry III down to the primer. The initial phone exchange clipped names and the manual recipe appeared below the resident list. Stack the two fields on phones and show the recipe first. No physical iPhone was used.

The 42-game smoke run checked physical ownership, resets, available actions, room order and capacity. Six guided deals won. The beginner strategy that ignored exchanges won none of six. The sample highlights the value of explaining exchanges and is too small to estimate player win rates. Extended balance runs were deferred for rapid feedback. Earlier results below describe prior versions.

# Blackwood Manor playtest journal

## Baseline · 27ad768

I ran each deal in a separate Chromium session against the running Docker site. Each run used the visible controls through turn nine, reloaded in the middle, then opened Review and replayed the last turn. No save injection or developer commands.

| Deal and screen | What I tried | Observed result |
| --- | --- | --- |
| 416 · 1366×768 | Midnight Dress, following the clues and stepping through the Library roll | History restored, 161. A six taught all six people. Playback finished with “No activity in this room” because the Courtyard was quiet. |
| 617 · 1024×768 | Midnight Dress, taking Master Weaving but leaving the writing kit behind | History unsettled, 63. The turn 7 clue suggested the Library. A third slot looked empty, but a kit in 1895 blocked the placement in 1885. Taking either visible book would erase a prerequisite. |
| 45 · 390×844 touch | Library, skipping writing and transcribing Optics with the notebook | History restored, 187. All three goals appeared complete on turn 6, then only two on turn 7. Turn 9 suggested moving guests in a mystery without an attendance goal. |
| 300 · 1440×900 | Thirteenth Bell, repairing the mechanism on turn 4 | History restored, 157. Alice’s sheet still said to collect the first edition after I had already carried it back. |

## First retest · Recovering the missed placement

On deal 617 I kept the kit in the Present. With the same dice I walked to the Study, placed Master Weaving, spent one action helping Alice and sent the invitation. On turn eight I went to the Workshop, placed loom and silk, and missed the crafting check. Preparing Alice on turn nine completed the dress. History restored, 161 points. The first suggested alternative, the Bedroom, cost just as much to teach but made the next walk two doors longer. The revised suggestion favours the Study.

Later reservations now appear on the board and in the room. An unclaimed book triggers a warning before its research disappears. Tapping Cancel preserves the book. The objective list tracks the Future during play and names the era during inspection.

## Second retest · Watching the house respond

I ran seven more full browser games after the first recovery run. I checked the last turn in Review every time. The same result returned after replay.

| Deal | Result and observation |
| --- | --- |
| 416 | History restored, 161. After stepping through the dice and resuming, the summary named all six learners. Alice’s sheet showed the lesson during replay. |
| 617 | History restored, 161. The new suggestion offered the Study. The Library explained the reserved writing kit. |
| 45 | History restored, 187 on a phone viewport with touch. All Future objectives stayed checked after turn six. The clue now recognised the finished lens. |
| 808 | History restored, 162 on a tablet viewport. Both guests reached the Ballroom. |
| 2 | History restored, 182. Filling the hand put the writing kit in the Courtyard. The Workshop roll succeeded without preparation. |
| 87 | History unsettled, 68. I left the kit in the Observatory. After saving the Library, the clue kept asking for a lens in a full room, even with enough actions to remove the kit. |
| 416 | History unsettled, 56. Passing every turn earned unused-action points. The last clue still suggested a first lesson even though three lessons and sewing need four separate turns. |

A separate rules stress run played 500 deterministic deals with 11,655 legal actions over 4,500 turns. It checked card uniqueness, hand and action limits, repeatable room resolution without mutating the input, and consistent skill levels across eras. All passed. These simulated deals are separate from browser runs.

## Third retest · Other ways to lose

I replayed the eight routes above and in the baseline, including the original hard route, plus three detours. I checked the ending and replay on eleven complete games. For the phone detour I restarted after the test tried to tap an individual supply card. On small screens the Supplies heading opens the list.

- **History restored.** The lens recovery on deal 87 went from 68 to 186. I took the kit on turn five, placed the lens, then passed the remaining turns. The clue and card agreed. The standard deals stayed at 416 → 161, 617 → 161, 45 → 187, 300 → 157, 808 → 162 and 2 → 182. Leaving the bell repair to turn nine on deal 403 also worked, scoring 158.
- **History unsettled.** Passing all turns still scored 56 and now explained the time limit. On deal 416 with a full hand I sent Practical Weaving to supplies, opened Supplies on a phone and collected the same book. I lost with 57 after delaying research. The writing kit clue on turn eight missed the fact that a new book would arrive too late.
- **History unsettled.** On deal 23 I held the invitation. The turn-eight hint proposed two placements, preparation and an invitation for five actions. I spent the four on crafting. On turn nine Alice was three doors away and the invitation only gave her two. I finished with 62. On a 720-pixel-high screen I had to scroll to see the entire row of retry controls.

## Fourth retest · Rebuilt local site and portable game

The rebuilt Docker site passed 13 nine-turn browser playthroughs, including the three deliberate failures below. I checked all 117 turns and the outcome of every replay. No unexpected blocked actions or browser errors were recorded. The session used separate browser contexts and viewports from 375×812 to 1440×900. The phone and tablet runs used simulated touch in Chromium.

| Deal | Final route | Points |
| --- | --- | ---: |
| 416 | Tutorial, step through the dice | 161 |
| 617 | Leave the kit, help Alice in the Study, prepare in the Workshop | 161 |
| 45 | Transcribe Optics on a phone | 187 |
| 300 | Repair early in the hard mystery | 157 |
| 808 | Two guests and a white rose | 162 |
| 2 | Full hand, recover the space, take the natural roll | 182 |
| 87 | Keep the kit until after teaching Optics II, then clear it for the lens | 186 |
| 416 | Pass all turns, expected loss | 56 |
| 416 | Rewrite a lesson, retrieve the protected book on a phone, research too late, expected loss | 57 |
| 23 | Hold the invitation, expected loss | 62 |
| 403 | Repair on turn nine | 158 |
| 23 | Send the invitation before crafting on turn eight, prepare on turn nine | 161 |
| 34 | Use the extra Open house step on turn nine | 161 |

Deal 23 now prioritises the invitation when four actions cannot cover both setup and preparation. When I ignored that clue, the final hint explained the three-door trip and the two remaining steps. The full result and retry controls fit at 1280×720. The late research clue now explains why a turn-nine book cannot produce a finished dress.

I also opened the portable HTML file directly and finished the three recovery routes on deals 617, 87 and 23. Scores and replay outcomes matched the site. That brings the journal to **39 completed browser games**, excluding the automated regression suite and the separate rules simulation.

One regression run timed out waiting two seconds for the first board during a simultaneous Docker build. The unchanged suite passed on a separate run. The lasting tests cover the missed placements, loss and retry, full-hand rewrite, room playback, publication warnings and late invitations. Clues are local suggestions. They do not search every possible nine-turn strategy.

# Goal edition · December 2026

## Starting observations

The previous edition's mobile Dress guide finished at 161. A tablet garden run scored 184 and a desktop inventor scored 185. All six residents could learn at once, location and room odds were easy to confuse, and the last few turns often involved waiting. The redesign makes learning personal, separates movement and acquisition, introduces a retention risk and shows who is working on which project.

## Independent browser sessions

Three independent agents each played three full nine-turn sessions with visible browser controls. They recorded their intended outcome and approach before moving. These are simulated player reviews, not human research.

| Session | Purpose and result | Change or observation |
| --- | --- | --- |
| 390×664 introductory Dress | Help Alice debut her work, 137 | Navigation covered End turn. Removed the overlap and verified the control in the viewport. Added the goal before the first action. |
| Desktop Unexpected Harvest 886593 | Get winter fruit to the kitchen, 156 | Retention rewarded holding materials. Earlier Future project could look missing when inspecting the Present. |
| Tablet Kitchen Ballet 389457 | Help Clara keep her promise to the staff, 135 | Curiosity raised the claim to 100%. The banner now explains separate checks. Added quality and an actual story ending. |
| Landscape Bell 421 | Unite Edmund and Clara with the bird, 156 | Moved instructions above the board, named the guest, clarified the outstanding tool roll. |
| Portrait Bell 421 | Repeat the same deal, 156 | Verified stable result and fixed the needless exchange instruction when space is available. |
| Desktop Flowers at Night 499973 | Protect an orchid through a failed attempt, 156 | The turn 6 failure correctly scheduled the turn 9 retry. Undo, repeated placement, reload and preview checked. |
| Desktop Midnight Dress 508623 | Test automatic wear and long-distance invitations, 155 | Clarified which residents count for the three-person bonus and estimated travel time. |
| Tablet An Open Exhibition 905126 | Rebuild the manor, 172 | Thomas produced a perfect model early. Protecting it mattered at the end. |
| Tablet Unexpected Harvest 922427 | Accelerate learning via Private Tutor, 139 | Henry succeeded on retry. Corrected Foresight to draw immediately and labelled the recipe era. |

The second pass revealed no blocking issue. Two runs per agent finished. On a five-point scale the mobile guide scored 4 for clarity and motivation and 5 for feedback, with only 2 for choice in a prescribed route. The strategy retest scored 4 for clarity, motivation, choices, discovery, feedback and pacing and 3 for depth and replay. The two exploration games both scored 4 for motivation and replay. Pacing was 3 for the guided test and exhibition. Autoplay now skips empty room announcements. The individual dice remain in History. Guided routes constrain choices intentionally. Open play still has room for more recipe variety and late-turn dilemmas.

## Reproducible balance checks

Run `npm run balance` after the browser tests. The initial campaign seed is 360. The runner plays 30 instances per policy and goal, checking ownership of all 90 physical draw cards, hand capacity, resident and room limits, legal movement, empty rooms after resolution and reference completions. It saves raw game rows and per-goal and per-policy aggregates to `test-results/balance.json`. The test suite also includes property-based samples and independent four-story action replays.

| Policy | Games | Wins |
| --- | ---: | ---: |
| Random legal moves | 1440 | 0% |
| Beginner following on-screen hints with different tool placement | 1440 | 88.2% |
| Collector | 1440 | 41.0% |
| Teacher | 1440 | 70.0% |
| Manipulator | 1440 | 53.1% |
| Craftsman | 1440 | 49.5% |
| Planner following the verified solution | 1440 | 100% |

The reference policy measures whether offered deals have a winning line. It is intentionally advantaged. The guided beginner rate exceeds the tentative 65–85% target, retained for accessibility. The independent teacher policy is a useful comparison. Crafter runs averaged 1.035 empty turns against a target of at most one. These results are policy-dependent and do not estimate the win rate of human players.

## Devices

Automated Chromium tests cover normal and practice saves, phone navigation, interactive guides, step highlighting, replay, responsive layout and offline play. Mobile WebKit runs use touch with 390×664, 375×548, 844×330 and 430×740 viewports. Each run uses the ordinary guided moves, pause, step, skip and reload. No physical iPhone was available.

# Autonomous residents · 31 December 2026

## Independent browser play

Three separate testers played nine turns on fresh saves. Each chose a motivation before evaluating the controls. These are agent playtests, not a survey of human players.

| Story and device | Motivation and result | What happened |
| --- | --- | --- |
| The Thirteenth Bell · 418 · 390×664 | Reunite Edmund and Clara to hear the missing hour. Guided win at 139 before the revision. | Edmund claimed the bird remotely from the Observatory. Discarding Clara’s spare primer missed a chance to teach her. The revised route uses it and earns the three-resident bonus. |
| An Empty Stage · 978900 · 1024×768 | Help Clara play the tune her sister remembers. Unguided win at 155. | Clara beat Margaret on a qualifying Gallery roll of 2. Favourite priority won the Ballroom kit even when Clara was last. A ribbon saved the violin when the strings were lost. |
| An Open Exhibition · 436109 · desktop | Rebuild the lost wing with Thomas. Loss at 58. | Thomas lost Hardwood on turn 6 before he could build. His tools were safe. The next draw missed Hardwood and recovery looked unlikely. The old loss message suggested protecting a finished object that never existed. |

| Tester | Clarity | Motivation | Choice | Discovery | Depth | Feedback | Pacing | Replay |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bell | 4 | 4 | 2 | 5 | 4 | 4 | 3 | 4 |
| Stage | 4 | 5 | 4 | 4 | 4 | 5 | 3 | 4 |
| Exhibition | 4 | 4 | 3 | 4 | 3 | 3 | 2 | 3 |

All ratings are out of five. A guided route deliberately limits choices. The slower phase helps with a close contest, though testers skipped routine turns. A late loss can still cost a game.

## Corrections and replay

- The ribbon now starts in its own decade. The loss log names the destination deck and next opportunity to draw from it. The final report checks for lost ingredients and uncollected creations.
- The handbook distinguishes future output from an existing object. The claim report lists the winner first. Invitations explain how earlier movement can change a later visit.
- Tightened the tablet roster so all six names fit. Added scroll arrows, retained swipe and moved the next guided card into view. The first arrow test exposed the old five-column hand grid under the new scrolling row. Removing that constraint restored full-width scrolling.
- Replayed the four revised walkthroughs by touch in mobile WebKit with a midgame reload, pause, step and skip. Dress earned 158 at 390×664, Library 138 at 375×548, Garden 158 at 844×330 and Bell 158 at 430×740. These are emulated viewports.

## Balance campaign

Run `npm run balance -- 360`. Each strategy gets 30 examples per goal across 48 goals. The simulator checks all 90 physical deck cards after actions, room and resident capacity, the end hand, coverage of twelve room rolls and six resident seats, cleanup and completion of the verified route. Each deal is screened for an attainable solution. Results describe these strategies on the screened distribution.

| Strategy | Wins across 1,440 games |
| --- | ---: |
| Random play | 0.0% |
| Beginner using a convenient tool room | 31.2% |
| Collector | 61.1% |
| Teacher using favourite rooms and claim forecasts | 88.7% |
| Manipulator | 74.9% |
| Craftsman placing the tool early | 32.2% |
| Planner following the validated walkthrough | 100.0% |

Room choice matters. The high success rate with favourite rooms suits an introductory puzzle. The planner follows a known solution, so its result measures walkthrough reliability. A second run after the corrections passed all 10,080 games again.
