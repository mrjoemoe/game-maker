# The Thirteenth Bell

A solo tabletop mystery in Blackwood Manor. Change three generations of history in nine turns. Read [the rules](RULEBOOK.md) or use Rules and the lightbulb in the game.

## Play

Run `./dev.sh up` and open [the local game](http://127.0.0.1:5173/). Use `./dev.sh down` to stop it. Set HOST_PORT to select a different loopback port. The container serves static files only.

For a portable copy, run `npm ci` and `npm run build` with Node 22. Open `dist/The-Thirteenth-Bell.html` directly in a modern browser. All code, fonts and art are embedded. Browser file storage policies vary. Use the local site for reliable resume. Saves and personal bests belong to that browser and origin.

## Development

- Run `npm ci` and `npm run dev` with the container stopped.
- Run `npm test` for the rules and deterministic solutions.
- Install Chromium with `npx playwright install chromium --only-shell`. Run `npm run e2e` to build, finish each scenario, check the portable file offline and capture six viewport sizes in test-results.
- Rules are pure transitions in src/game.ts. The catalogue lives in src/content.ts. The reference routes are test inputs only. Playback uses snapshots of the actual rolls. The game holds an active player and player list for future expansion. Multiplayer, accounts and servers are outside this release.

The old platform is preserved at revision 3983540. No old prototypes or reference submodules are required to play. Character, hand and supply drawings use SVG with Lucide icons. The original mansion and card-back decorations were generated for this game. The bundled fonts are Alegreya and DM Sans via Fontsource.
