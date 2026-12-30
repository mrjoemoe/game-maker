## 1. Simulation
- [x] 1.1 Retire platform and configure standalone dependencies — verify: npm ls --depth=0
- [x] 1.2 Author rooms, cards, missions and turn actions — verify: npm test
- [x] 1.3 Resolve movement, dice, teaching, research and historical dependencies — verify: npm test
- [x] 1.4 Validate probabilities and 100 seeds per challenge — verify: npm test
## 2. Playtest
- [x] 2.1 Build illustrated responsive board, cards and resident inspection — verify: npm run build
- [x] 2.2 Add playback, help, undo, save, scoring and replay — verify: npm run e2e
- [x] 2.3 Check four browser wins and visual layouts — verify: npm run e2e
- [x] 2.4 Ship documented local container — verify: ./dev.sh up && curl -fsS http://127.0.0.1:5173/
- [x] 2.5 Verify standalone HTML play with networking disabled — verify: npm run e2e
