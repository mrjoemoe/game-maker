# The Thirteenth Bell · Blackwood Manor

A solo strategy game played across 1885, 1895 and 1905. Pick one of three goals, move your hourglass through the house and help the right resident make or collect an object in time for the ninth turn. [Read the rulebook](RULEBOOK.md) or use the in-game menu.

## Play

Start with `./dev.sh up` and open [the local board](http://127.0.0.1:5173/). On a phone connected to the same tailnet, use [the private HTTPS game](https://homelab-main.tail0efb25.ts.net:8448/). For offline play, open the built `dist/The-Thirteenth-Bell.html`. The app embeds the illustrations, fonts and rules in that file.

Select **Tutorial · Alice’s Midnight Dress** or open **Walkthroughs** from the menu. Each of the four guided games uses the same rules as normal play and keeps an independent save. The room, card or control outlined in gold is the next step. A normal game also offers optional hints through the compass below the board. Use the same browser and origin to resume. Private browsing and file URLs may limit storage.

| Walkthrough | What it teaches |
| --- | --- |
| [The Midnight Dress](https://homelab-main.tail0efb25.ts.net:8448/#walkthrough/dress) | Bring Alice's discoveries back in time and equip her dress |
| [The Library That Never Burned](https://homelab-main.tail0efb25.ts.net:8448/#walkthrough/library) | Have Edmund build a safe projector and cross the house |
| [A Garden of Secrets](https://homelab-main.tail0efb25.ts.net:8448/#walkthrough/garden) | Coordinate Henry and Margaret for a gift |
| [The Thirteenth Bell](https://homelab-main.tail0efb25.ts.net:8448/#walkthrough/bell) | Teach three residents and reunite two of them |

You start with three cards, then draw two each turn. Swipe across the hand on a phone. Play or discard down to seven to end the turn. Choose **Claim order** to inspect who competes for objects and which rooms go first. On a phone it is inside **Residents**. The **Resident handbook** shows each recipe and its destination. Walk to the author’s favourite room and collect a new manual before the next claims.

Autonomous play uses a fresh save slot because earlier deals contained assigned work and different card counts. The earlier data is left intact in browser storage.

The classic edition and its saved games are available through **Game menu → Open the classic edition** or by appending `?classic` to the base URL. It retains its own four-action rules and test suite.

## Verification

Run `npm ci`, `npm test`, `npm run build`, `npm run e2e` and `npm run balance`. Install Chromium once with `npx playwright install chromium --only-shell` when needed. The browser tests start their own server on loopback port 4174. The balance command writes per-goal, per-strategy and per-deal metrics to `test-results/balance.json`. Pass another integer seed with `npm run balance -- 916`. Run it after the browser tests, which clear the output folder. See [the journal](PLAYTEST.md) for playthroughs, limitations and results.

The current edition lives in `src/manor`. The deterministic resolver produces events and mat snapshots. Guided and free play call the same actions. The project is local-only. There are no accounts, external art requests or multiplayer server. The goal edition keeps player turn ownership separate from shared resident state. The old platform is preserved at 3983540.

## Hosting

The container binds to loopback only. This host uses the existing Tailscale Serve handler on HTTPS port 8448 forwarding to 127.0.0.1:5173. Inspect it with `tailscale serve status`. The portable HTML and private site are both built from the same source.
