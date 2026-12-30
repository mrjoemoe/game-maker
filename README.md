# The Thirteenth Bell

A solo tabletop mystery in Blackwood Manor. Change three generations of history in nine turns. Read [the rules](RULEBOOK.md) or use Rules and the lightbulb in the game.

## Play

Run `./dev.sh up` and open [the local game](http://127.0.0.1:5173/). Use `./dev.sh down` to stop it. Set HOST_PORT to select a different loopback port. The container serves static files only.

For a portable copy, run `npm ci` and `npm run build` with Node 22. Open `dist/The-Thirteenth-Bell.html` directly in a modern browser. All code, fonts and art are embedded. Browser file storage policies vary. Use the local site for reliable resume. Saves and personal bests belong to that browser and origin.

## Guided practice

Choose **Walkthrough** below the board or in Rules for a numbered guide to the current mystery. Choose **Play along** to practise. The interactive guide uses the same actions and scoring as the regular game. Each mystery has a separate practice save. Append `#walkthrough/dress`, `#walkthrough/library`, `#walkthrough/garden` or `#walkthrough/bell` to the game URL to open a walkthrough directly.

## Play on iPhone

Connect Tailscale on the phone and open the HTTPS address shown by `tailscale serve status` for port 8448 in Safari. Use the same address and browser each time to resume. The phone has its own save. In portrait, scroll down on short screens for residents and goals. Rotate the phone to put the hand beside the board. Tap a resident to see skills and room odds, then tap the odds label to clear them.

The game runs on loopback. This host uses a dedicated private [Tailscale Serve](https://tailscale.com/docs/reference/tailscale-cli/serve) route. To restore the route if it is missing, first confirm port 8448 is free and the game is running on 5173. Run `tailscale serve --bg --https=8448 http://127.0.0.1:5173`. To remove only this route run `tailscale serve --https=8448 off`. Remove the route before reusing the origin port for another application or a development server.

## Development

- Run `npm ci` and `npm run dev` with the container stopped.
- Run `npm test` for the rules and deterministic solutions.
- Install Chromium with `npx playwright install chromium --only-shell`. Run `npm run e2e` to build, finish each scenario, check the portable file offline and capture six viewport sizes in test-results.
- Rules are pure transitions in src/game.ts. The catalogue lives in src/content.ts. The walkthrough and browser tests share reference routes. Playback uses snapshots of the actual rolls. The game holds an active player and player list for future expansion. Multiplayer, accounts and servers are outside this release.

The old platform is preserved at revision 3983540. No old prototypes or reference submodules are required to play. Character, hand and supply drawings use SVG with Lucide icons. The original mansion and card-back decorations were generated for this game. The bundled fonts are Alegreya and DM Sans via Fontsource.
