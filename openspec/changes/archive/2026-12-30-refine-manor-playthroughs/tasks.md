## 1. Click, log and repeat
- [x] 1.1 Record full initial runs, including alternative choices — verify: grep -c "History " PLAYTEST.md
- [x] 1.2 Correct room reservations, teaching guidance and publication warnings — verify: npm test
- [x] 1.3 Align resolution, replay and objective feedback — verify: npm run e2e
- [x] 1.4 Repeat browser playtests, verify edge cases and document outcomes — verify: npm test && npm run build && npm run e2e
- [x] 1.5 Verify the local site and portable build — verify: ./dev.sh up && curl -fsS http://127.0.0.1:5173/
- [x] 1.6 Cover full-hand protected copies, blocked projects and loss feedback from the second retest — verify: npm test && npm run e2e
- [x] 1.7 Test the last invitation, research deadline and small-screen result controls — verify: npm test && npm run e2e
