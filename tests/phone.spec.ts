import { test, expect } from "@playwright/test";
import { solutions } from "../src/routes";

test.use({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 664 },
});

test("iPhone board and tap targets stay clear of the hand", async ({
  page,
}) => {
  await page.goto("/?classic");
  await page.getByTestId("room4").waitFor();
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [375, 548],
    [390, 664],
    [430, 739],
    [320, 510],
    [844, 330],
    [667, 330],
  ]) {
    await page.setViewportSize({ width, height });
    const metrics = await page.evaluate(() => {
      const box = (q: string) =>
        document.querySelector(q)!.getBoundingClientRect();
      const board = box(".map"),
        hand = box(".hand");
      const targets = Array.from(
        document.querySelectorAll(
          "nav button, .status button, .end button, .ap button, .person",
        ),
        (el) => el.getBoundingClientRect(),
      );
      return {
        width: document.documentElement.scrollWidth,
        clear:
          (hand.top >= board.bottom || hand.left >= board.right) &&
          box(".era").bottom <= board.top,
        minTarget: Math.min(...targets.flatMap((t) => [t.width, t.height])),
        bottom: Math.max(board.bottom, box(".end button").bottom),
      };
    });
    expect(metrics.width).toBe(width);
    expect(metrics.clear, String(width)).toBe(true);
    expect(metrics.minTarget, String(width)).toBeGreaterThanOrEqual(44);
    expect(metrics.bottom).toBeLessThanOrEqual(height);
  }
});
test("tap to inspect and clear resident checks, then finish nine turns", async ({
  page,
}) => {
  await page.goto("/?classic");
  await page.locator(".person").first().tap();
  await page.getByRole("button", { name: "Show odds on the board" }).tap();
  await expect(page.locator(".map .check")).toHaveCount(12);
  await expect(page.locator(".legend")).toBeVisible({ timeout: 1000 });
  await page.locator(".legend").tap();
  await expect(page.locator(".map .check")).toHaveCount(0);
  const tap = (id: string) => page.getByTestId(id).tap();
  for (const [i, actions] of solutions[0].entries()) {
    if (i === 4) await page.reload();
    for (const id of actions) {
      const [kind, key] = id.split(":");
      if (kind === "go") await tap("room" + key);
      else if (kind === "put") await tap("card" + key);
      else await page.locator(".room.here").tap();
      await tap(id);
    }
    await tap("end");
    await tap("skip");
  }
  await expect(page.getByRole("dialog")).toContainText("History restored");
});
