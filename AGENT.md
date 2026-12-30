# The Thirteenth Bell
This is a standalone game. Keep rules deterministic, independently testable and separate from playback. Update RULEBOOK.md for behaviour changes.
Use OpenSpec for every durable change. Validate, test, archive, commit and push. Run npm ci, npm test, npm run build and npm run e2e. Install the browser with npx playwright install chromium --only-shell when needed.
Keep external references browse-only. Archive 3983540 preserves the old platform and its tests.
