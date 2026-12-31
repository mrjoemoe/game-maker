# The Thirteenth Bell · Blackwood Manor

A solo strategy game played across 1885, 1895 and 1905. Pick one of three goals, move your hourglass through the house and help the right resident make or collect an object in time for the ninth turn. [Read the rulebook](RULEBOOK.md) or use the in-game menu.

## Play

Start with `./dev.sh up` and open [the local board](http://127.0.0.1:5173/). On a phone connected to the same tailnet, use [the private HTTPS game](https://homelab-main.tail0efb25.ts.net:8448/). For offline play, open the built `dist/The-Thirteenth-Bell.html`. The app embeds the illustrations, fonts and rules in that file.

Select **Tutorial · Alice’s Midnight Dress** or open **Walkthroughs** from the menu. Each of the six guided games uses the same rules as normal play and keeps an independent save. The room, card or control outlined in gold is the next step. In a normal game the compass opens the handbook at your pinned recipe or current goal. Use the same browser and origin to resume. Private browsing and file URLs may limit storage.

| Walkthrough | What it teaches |
| --- | --- |
| [The Midnight Dress](https://homelab-main.tail0efb25.ts.net:8448/#walkthrough/dress) | Bring Alice's discoveries back in time and equip her dress |
| [A House Rebuilt](https://homelab-main.tail0efb25.ts.net:8448/#walkthrough/library) | Follow Thomas from Carpentry I through publication to a working model |
| [A Garden of Secrets](https://homelab-main.tail0efb25.ts.net:8448/#walkthrough/garden) | Have Henry grow a rare flower and carry it to the Ballroom |
| [The Thirteenth Bell](https://homelab-main.tail0efb25.ts.net:8448/#walkthrough/bell) | Make a clockwork bird and attract Edmund to the Clocktower |
| [The Royal Reception](https://homelab-main.tail0efb25.ts.net:8448/#walkthrough/royal) | Combine Henry's paper, Clara's book and Margaret's diplomacy |
| [An Empty Stage](https://homelab-main.tail0efb25.ts.net:8448/#walkthrough/stage) | Help Clara make an enchanted violin |

Draw three cards each turn. Spend five actions on walking up to three doors per action, leaving cards and collecting objects. Once per turn, one action can exchange up to three cards for available cards in the active deck. Keep up to seven at turn end. On phones, tap Exchange, a hand card or the draw pile. Trim lets you discard several cards at once. The gold **YOU** marker shows your position.

Use **Handbook → All skills** for all 18 levels, or open **Sources and uses** on a hand card. Expand any recipe to see current owners, room destinations, ingredients, tools and skill requirements. Only level I books can be drawn. Each higher edition requires a Writing kit and the prior skill level. Any resident can learn any skill.

This assessment update retains existing decade saves. New deals use the updated workshop recipes and household bonus. The hosted game checks for a new build every ten seconds while visible. Choose **Update ready · Refresh** to load a published revision at a convenient moment.

The classic edition and its saved games are available through **Game menu → Open the classic edition** or by appending `?classic` to the base URL. It retains its own four-action rules and test suite.

## Verification

Run `npm ci`, `npm test`, `npm run build`, `npm run e2e` and `npm run balance`. Install Chromium once with `npx playwright install chromium --only-shell` when needed. The browser tests start their own server on loopback port 4174. Use `npm run balance -- --quick` for a 1,440-game smoke check. The balance command writes per-goal, per-strategy and per-deal metrics to `test-results/balance.json`. Pass another integer seed with `npm run balance -- 916`. Run it after the browser tests, which clear the output folder. See [the journal](PLAYTEST.md) for playthroughs, limitations and results.

The current edition lives in `src/manor`. The deterministic resolver produces events and mat snapshots. Guided and free play call the same actions. The project is local-only. There are no accounts, external art requests or multiplayer server. The goal edition keeps player turn ownership separate from shared resident state. The old platform is preserved at 3983540.

## Hosting

The container binds to loopback only. This host uses the existing Tailscale Serve handler on HTTPS port 8448 forwarding to 127.0.0.1:5173. Inspect it with `tailscale serve status`. The portable HTML and private site are both built from the same source.

## Measured play

See the [solo assessment](ASSESSMENT.md) for before-and-after results, the confirmed win range and remaining weaknesses. The [evaluation guide](scripts/assessment/README.md) explains how to repeat the paired campaigns, verify recipes and generate the standalone interactive atlas. The [blind test protocol](scripts/assessment/PANEL.md) covers first-time feedback. In the tutorial choose **Try my own moves** and **Resume guided step** to experiment without losing your place.
