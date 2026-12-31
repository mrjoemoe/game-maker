import { chromium, webkit } from "playwright";
import { mkdirSync } from "node:fs";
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
let failed = 0;
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(
    engine === webkit ? { executablePath: process.env.WEBKIT_EXECUTABLE } : {},
  );
  try {
    for (const [width, height] of sizes) {
      const id = engine.name() + "-" + width;
      const touch = width < 1100;
      const p = await browser.newPage({
        viewport: { width, height },
        hasTouch: touch,
        isMobile: touch,
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(2600);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      const shot = (phase) =>
        p.screenshot({ path: dir + "/" + id + "-" + phase + ".png" });
      const press = async (selector) => {
        const b = p.locator(selector).first();
        if (touch) await b.tap();
        else await b.click();
      };
      try {
        await p.goto(url);
        await press(".v-offer");
        await p.evaluate(() => document.fonts.ready);
        await shot("draw");
        assert.equal(await p.locator(".v-card").count(), 3);
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          "horizontal overflow",
        );
        await press(".v-exchange");
        await p.locator("dialog select").nth(1).selectOption({ index: 1 });
        await press("dialog .v-bright");
        await press('[aria-label="Undo"]');
        await press(".v-guide");
        await shot("book");
        await press("dialog [aria-label=Close]");
        for (let t = 0; t < 2; t++) {
          await press(".v-commit .v-bright");
          await p.getByRole("button", { name: "Skip", exact: true }).click();
          await p.locator(".v-journey").waitFor();
          await press(".v-continue");
        }
        await p.reload();
        await p.locator(".v-excess").waitFor();
        await shot("hand");
        if (await p.locator(".v-prev").isVisible()) {
          await press(".v-prev");
          assert.equal(
            await p.locator("dialog").count(),
            0,
            "Arrow opened underlying card",
          );
        }
        await press(".v-excess");
        await press(".v-trim button");
        await press(".v-trim button:nth-child(2)");
        await press("dialog .v-bright");
        assert.equal(await p.locator(".v-card").count(), 7);
        assert.deepEqual(errors, []);
        console.log("PASS", id, height);
      } catch (e) {
        failed++;
        console.log("FAIL", id, e.message.slice(0, 390), errors);
        await shot("error");
      } finally {
        await p.close();
      }
    }
  } finally {
    await browser.close();
  }
}
process.exitCode = failed ? 1 : 0;
