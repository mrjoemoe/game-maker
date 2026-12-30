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
