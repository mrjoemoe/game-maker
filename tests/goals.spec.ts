import { test, expect, Page } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { guides } from "../src/manor/catalog";
test("offers three goals and a complete card collection", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".v-offer")).toHaveCount(3, { timeout: 1600 });
  await page.getByRole("button", { name: "Card library" }).first().click();
  await expect(page.locator(".v-catalogue button")).toHaveCount(180);
  await page.keyboard.press("Escape");
  await page.locator(".v-offer").first().click();
  await expect(page.locator(".v-room")).toHaveCount(12);
  await expect(page.locator(".v-card")).toHaveCount(3);
  await page.getByText("Shared mat", { exact: true }).click();
  await expect(page.locator("dialog td")).toHaveCount(72);
});
async function followGuide(page: Page) {
  let rounds = 0;
  for (let i = 0; i < 60; i++) {
    const next = page.locator('[aria-current="step"]:visible');
    await expect(next).toHaveCount(1, { timeout: 1800 });
    const role = await next.innerText();
    await next.click();
    if (role.includes("End turn")) {
      rounds++;
      await page.getByRole("button", { name: "Skip", exact: true }).click();
      if (rounds === 9) break;
      await page.getByRole("button", { name: /Continue/ }).click();
      if (rounds === 4) await page.reload();
    } else {
      const action = page.locator('dialog [aria-current="step"]');
      await expect(action).toBeEnabled({ timeout: 1800 });
      await action.click();
    }
  }
  await expect(page.locator("dialog")).toContainText("History restored");
  expect(rounds).toBe(9);
}
for (const guide of guides)
  test(
    "finish " + guide.slug + " on a phone and reload halfway",
    async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 664 });
      await page.goto("/#walkthrough/" + guide.slug);
      await followGuide(page);
    },
  );
test("offline story, undo, return to original save and inspect odds", async ({
  page,
  context,
}) => {
  await context.setOffline(true);
  await page.goto(pathToFileURL("dist/The-Thirteenth-Bell.html").href);
  await page.locator(".v-offer").first().click();
  const story = await page.locator(".v-right h2").innerText();
  await page.locator('[data-room="4"]').click();
  await page.getByText("Walk to Library", { exact: true }).click();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator('[data-room="5"]')).toHaveClass(/v-here/);
  await page.getByText("Walkthrough", { exact: true }).click();
  await page.locator("dialog .v-choice").first().click();
  await page.getByRole("button", { name: "Game menu" }).click();
  await page.getByText("Return to my game").click();
  await expect(page.locator(".v-right h2")).toHaveText(story);
});
test("shows the tutorial objective and keeps End turn above the mobile navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/#walkthrough/dress");
  await expect(page.locator(".v-guide")).toContainText("Clocktower", {
    timeout: 1200,
  });
  const end = await page.locator(".v-commit .v-bright").boundingBox();
  const nav = await page.locator(".v-tabs").boundingBox();
  expect(end!.y + end!.height).toBeLessThanOrEqual(nav!.y);
  expect(end!.y + end!.height).toBeLessThanOrEqual(664);
});
test("returns from a preview inside the play dialog", async ({ page }) => {
  await page.goto("/");
  await page.locator(".v-offer").first().click();
  await page.locator(".v-era").nth(1).click();
  await page.locator(".v-card").first().click();
  await expect(page.locator("dialog")).toContainText("Viewing Present", {
    timeout: 1200,
  });
  await page
    .locator("dialog")
    .getByText(/Return to Past/)
    .click();
  await expect(page.locator("dialog .v-bright")).toBeEnabled();
});
test("landscape keeps the current instruction and next action in view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/#walkthrough/bell");
  const instruction = page.locator(".v-guide");
  await expect(instruction).toContainText("Clara", { timeout: 1300 });
  const box = await instruction.boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(390);
});
test("ordinary game can win from hints with a saved undo and a faithful replay", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".v-offer").first().click();
  await page.locator(".v-guide").click();
  await page.getByRole("button", { name: "Highlight next move" }).click();
  const r = page.locator("[aria-current=step]:visible");
  await r.click();
  await page.locator("dialog [aria-current=step]").click();
  await page.reload();
  await page.getByRole("button", { name: "Undo" }).click();
  await page.locator(".v-guide").click();
  const highlight = page.getByRole("button", { name: "Highlight next move" });
  if (await highlight.count()) await highlight.click();
  else await page.keyboard.press("Escape");
  await followGuide(page);
  await page.getByRole("button", { name: "Review history" }).click();
  await page.getByRole("button", { name: "Replay turn" }).last().click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.locator(".v-list .v-on")).toHaveCount(0);
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Results", exact: true }).click();
  await expect(page.locator("dialog")).toContainText("History restored");
});
test("room contents, open placement, independent recipes and all twelve dice are visible", async ({
  page,
}) => {
  await page.goto("/#walkthrough/dress");
  const tile = (n: number) => page.locator('[data-room="' + n + '"]');
  await tile(4).hover();
  await expect(tile(4).getByRole("tooltip")).toContainText("Alice", {
    timeout: 1800,
  });
  await page
    .getByRole("button", { name: "Resident handbook", exact: true })
    .click();
  await expect(page.locator("dialog")).toContainText("Writing kit");
  await expect(page.locator("dialog")).toContainText("Midnight dress");
  await expect(page.locator("dialog")).not.toContainText("Assign");
  await page.keyboard.press("Escape");
  await tile(4).click();
  await page.locator("dialog [aria-current=step]").click();
  await page.locator(".v-card").first().click();
  await expect(page.locator("dialog .v-select")).toHaveCount(0);
  await expect(page.locator("dialog")).toContainText("First claim");
  await page.locator("dialog [aria-current=step]").click();
  await tile(4).click();
  await expect(page.locator(".v-room-objects")).toContainText("Weaving primer");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "End turn", exact: true }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.locator("[data-roll]")).toHaveCount(12);
  const before = await page.locator("[data-roll]").allTextContents();
  await page.getByRole("button", { name: "Step", exact: true }).click();
  expect(await page.locator("[data-roll]").allTextContents()).toEqual(before);
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(page.locator("dialog .v-roll-list")).toContainText("Library");
});
test("a full hand draws past seven then needs free discards before ending", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".v-offer").first().click();
  const end = page.locator(".v-commit .v-bright");
  for (const count of [5, 7, 9]) {
    await end.click();
    await page.getByRole("button", { name: "Skip" }).click();
    await page.getByRole("button", { name: /Continue/ }).click();
    await expect(page.locator(".v-card")).toHaveCount(count);
  }
  await expect(end).toBeDisabled();
  for (let i = 0; i < 2; i++) {
    await page.locator(".v-card").last().click();
    await page
      .getByRole("button", { name: "Discard card", exact: true })
      .click();
  }
  await expect(end).toBeEnabled();
  await expect(page.locator(".v-budget .v-on")).toHaveCount(6);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(end).toBeDisabled();
});
test("all six names fit on tablet and a long hand has visible navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/");
  await page.locator(".v-offer").first().click();
  const height = await page
    .locator(".v-left .v-list b")
    .evaluateAll((list) =>
      Math.max(...list.map((x) => x.getBoundingClientRect().height)),
    );
  expect(height).toBeLessThan(26);
  const end = page.locator(".v-commit .v-bright");
  for (let i = 0; i < 3; i++) {
    await end.click();
    await page.getByRole("button", { name: "Skip", exact: true }).click();
    await page.getByRole("button", { name: /Continue/ }).click();
  }
  const box = (await end.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(768);
  await page
    .getByRole("button", { name: "Earlier cards" })
    .click({ timeout: 1800 });
  await expect(page.locator(".v-card").first()).toBeInViewport({ ratio: 0.9 });
});
