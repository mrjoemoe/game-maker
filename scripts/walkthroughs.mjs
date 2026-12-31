// Exercise the highlighted UI, including save/resume. No direct game state access.
import { chromium, webkit } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const [url, dir] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const sizes = [
  [375, 667],
  [390, 844],
  [430, 932],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [1366, 768],
  [1920, 1080],
];
const stories = [
  "dress",
  "bell",
  "stage",
  "royal",
  "garden",
  "library",
  "stage",
  "royal",
];
let failures = 0;
for (const engine of [chromium, webkit]) {
  const b = await engine.launch(
    engine === webkit ? { executablePath: process.env.WEBKIT_EXECUTABLE } : {},
  );
  try {
    for (let i = 0; i < sizes.length; i += 2) {
      await Promise.all(
        sizes.slice(i, i + 2).map(async ([width, height], j) => {
          const story = stories[i + j],
            touch = width <= 1024;
          const id = engine.name() + "-" + width + "-" + story;
          const p = await b.newPage({
            viewport: { width, height },
            isMobile: touch,
            hasTouch: touch,
            reducedMotion: "reduce",
          });
          p.setDefaultTimeout(4500);
          const log = [],
            errors = [];
          p.on("pageerror", (e) => errors.push(e.message));
          const press = async (l) => {
            if (touch) await l.tap();
            else await l.click();
          };
          const btn = (name) => p.getByRole("button", { name });
          let turns = 0;
          try {
            await p.goto(url + "#walkthrough/" + story);
            const next = p.locator("[aria-current=step]:visible");
            for (let k = 0; k < 65; k++) {
              await next.waitFor();
              const title = await next.innerText();
              const pos = await next.boundingBox();
              const c = {
                title,
                visible:
                  pos.x >= -1 &&
                  pos.y >= -1 &&
                  pos.y + pos.height <= height + 1 &&
                  pos.x + pos.width <= width + 1,
              };
              log.push(c);
              await press(next);
              if (title.includes("End turn")) {
                turns++;
                await press(btn(/^Skip$/));
                if (turns === 9) break;
                await press(btn(/^Continue/));
                if (turns === 4) await p.reload();
              } else {
                const step = p.locator("dialog [aria-current=step]");
                c.action = await step.innerText();
                await press(step);
              }
            }
            const ending = await p.locator("dialog").innerText();
            assert.equal(turns, 9);
            assert.match(ending, /History restored/);
            assert.deepEqual(errors, []);
            console.log(
              "PASS",
              id,
              log.length,
              "steps",
              log.filter((c) => !c.visible).length,
              "needed scrolling",
            );
          } catch (e) {
            failures++;
            console.error("FAIL", id, turns, e.message.slice(0, 450));
            await p.screenshot({ path: dir + "/" + id + ".png" });
          } finally {
            writeFileSync(
              dir + "/" + id + ".json",
              JSON.stringify({ log, turns, errors }, null, 2),
            );
            await p.close();
          }
        }),
      );
    }
  } finally {
    await b.close();
  }
}
process.exitCode = failures ? 1 : 0;
