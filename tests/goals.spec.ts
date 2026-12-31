import { test, expect, Page } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { guides, innate } from "../src/manor/catalog";
test("offers three goals and a complete card collection", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".v-offer")).toHaveCount(3, { timeout: 1600 });
  await page.getByRole("button", { name: "Card library" }).first().click();
  await expect(page.locator(".v-catalogue button")).toHaveCount(102);
  await page.keyboard.press("Escape");
  await page.locator(".v-offer").first().click();
  await expect(page.locator(".v-room")).toHaveCount(16);
  await expect(page.locator(".v-card")).toHaveCount(3);
  await page.getByText("Shared mat", { exact: true }).click();
  await expect(page.locator("dialog td")).toHaveCount(96);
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
  // The Ribbon needs an existing possession and cannot be played in an empty mansion.
  await page.locator('.v-card:not([data-card^="ribbon:"])').first().click();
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
  await expect(instruction).toContainText("Edmund", { timeout: 1300 });
  const box = await instruction.boundingBox();
  expect(box!.y + box!.height).toBeLessThanOrEqual(390);
});
test("reception walkthrough wins with a saved undo and a faithful replay", async ({
  page,
}) => {
  await page.goto("/#walkthrough/royal");
  const r = page.locator("[aria-current=step]:visible");
  await r.click();
  await page.locator("dialog [aria-current=step]").click();
  await page.reload();
  await page.getByRole("button", { name: "Undo" }).click();
  await followGuide(page);
  await page.getByRole("button", { name: "Review history" }).click();
  await page.getByRole("button", { name: "Replay turn" }).last().click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.locator(".v-list .v-on")).toHaveCount(
    innate.reduce((n, skills, i) => n + skills[i], 0),
  );
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Results", exact: true }).click();
  await expect(page.locator("dialog")).toContainText("History restored");
});
test("room contents, open placement, independent recipes and all sixteen dice are visible", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0.000416;
  });
  await page.goto("/");
  await page.locator(".v-offer").first().click();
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
  await page.getByText("Walk to Library", { exact: true }).click();
  await page.locator(".v-card").filter({ hasText: "Lace" }).click();
  await expect(page.locator("dialog .v-select")).toHaveCount(0);
  await expect(page.locator("dialog")).toContainText("First claim");
  await page.getByRole("button", { name: "Play in Library" }).click();
  await tile(4).click();
  await expect(page.locator(".v-room-objects")).toContainText("Lace");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "End turn", exact: true }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.locator("[data-roll]")).toHaveCount(16);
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
  for (const count of [6, 9]) {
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
  await expect(page.locator(".v-actions .v-on")).toHaveCount(5);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(end).toBeDisabled();
});
test("all six names fit on tablet and a large hand displays portrait cards in four columns", async ({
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
  for (let i = 0; i < 2; i++) {
    await end.click();
    await page.getByRole("button", { name: "Skip", exact: true }).click();
    await page.getByRole("button", { name: /Continue/ }).click();
  }
  const box = (await end.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(768);

  const grid = await page
    .locator(".v-cards")
    .evaluate(
      (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
    );
  expect(grid).toBe(4);
  const card = (await page.locator(".v-card").first().boundingBox())!;
  expect(card.height).toBeGreaterThan(card.width);
  await page.locator(".v-card").last().click();
  await expect(page.locator("dialog")).toContainText("Discard card");
});
test("handbook connects all eighteen levels, supplies and nested recipes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto("/#walkthrough/library");
  await page.getByRole("button", { name: "Handbook", exact: true }).click();
  const browse = page.getByLabel("Browse recipes");
  const tree = page.locator(".v-tree");
  await page.locator(".v-skills-index summary").click();
  await expect(page.locator(".v-skills-index button")).toHaveCount(18);
  await page.getByRole("button", { name: "Carpentry I", exact: true }).click();
  await expect(tree).toContainText("Carpentry primer");
  await expect(tree).toContainText("Past deck");
  await tree.getByText("II · Craft", { exact: true }).click();
  await expect(tree.locator(".v-book-source").first()).toContainText(
    "Carpentry I + Writing kit",
  );
  await tree.getByText("III · Craft", { exact: true }).click();
  await expect(tree.locator(".v-book-source").first()).toContainText(
    "Carpentry II + Writing kit",
  );
  await tree.getByRole("button", { name: /^Carpentry II / }).click();
  await expect(
    tree.getByRole("button", { name: /^Writing kit/ }).first(),
  ).toContainText("Present deck");
  await tree.getByRole("button", { name: /^Carpentry I / }).click();
  await expect(tree).toContainText("Past deck · Carpentry primer");
  await browse.selectOption("seal");
  await tree.getByRole("button", { name: /^Royal paper/ }).click();
  await expect(tree.getByRole("button", { name: /^Fine paper/ })).toContainText(
    "Past deck",
  );
  await expect(tree.getByRole("button", { name: /^Reed/ })).toContainText(
    "Present deck",
  );
  await browse.selectOption("cabinet");
  await tree.getByText("Expand all").click();
  await expect(tree).toContainText("Copper wire");
  expect(
    await page
      .locator("dialog")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
});

test("exchanges three cards from the active deck then restores the hand and actions on Undo", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto("/");
  await page.locator(".v-offer").first().click();
  const cards = () =>
    page
      .locator(".v-card")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-card")));
  const before = await cards();
  await page.locator(".v-card").first().click();
  await page.getByText(/Exchange up to 3 cards/).click();
  for (let i = 1; i <= 3; i++) {
    if (i > 1) await page.getByRole("button", { name: /Add another/ }).click();
    await page.getByLabel("Replacement card " + i).selectOption({ index: 1 });
  }
  await page.getByRole("button", { name: /Exchange 3 cards/ }).click();
  expect((await cards()).every((x) => !before.includes(x))).toBe(true);
  await expect(page.locator(".v-actions")).toContainText("4/5");
  await expect(page.locator(".v-exchange")).toBeDisabled();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  expect(await cards()).toEqual(before);
  await expect(page.locator(".v-actions")).toContainText("5/5");
  await expect(page.locator(".v-exchange")).toBeEnabled();
});
test("touch hand review discards several cards in one undoable step", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.locator(".v-offer").first().click();
  await expect(page.locator(".v-commit .v-exchange")).toBeVisible();
  for (let i = 0; i < 2; i++) {
    await page.locator(".v-commit .v-bright").click();
    await page.getByRole("button", { name: "Skip" }).click();
    await expect(page.locator(".v-journey")).toBeVisible();
    await page.getByRole("button", { name: /Continue/ }).click();
  }
  await page.locator(".v-excess").click();
  const choices = page.locator(".v-trim button");
  await choices.nth(1).click();
  await choices.nth(2).click();
  await page.getByRole("button", { name: /Discard 2 cards/ }).click();
  await expect(page.locator(".v-card")).toHaveCount(7);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator(".v-card")).toHaveCount(9);
});
test("choose highlights or every roll and still inspect the same whole phase", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".v-offer").first().click();
  await page.locator(".v-commit .v-bright").click();
  await page.getByRole("button", { name: "Pause" }).click();
  const mode = page.getByRole("button", { name: "Highlights", exact: true });
  await mode.click();
  await expect(page.getByRole("button", { name: "All events" })).toBeVisible();
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(page.locator("dialog .v-roll-list > span")).toHaveCount(16);
});
test("try a different practice move, reload and restore the exact tutorial step", async ({
  page,
}) => {
  await page.goto("/#walkthrough/dress");
  const banner = page.locator(".v-guide");
  const expected = await banner.innerText();
  await page.locator('[data-room="8"]').click();
  await page.getByRole("button", { name: "Try my own moves" }).click();
  await page.locator('[data-room="8"]').click();
  await page.getByRole("button", { name: "Walk to Study" }).click();
  await page.reload();
  await expect(page.locator('[data-room="8"]')).toHaveClass(/v-here/);
  await page.getByRole("button", { name: /Resume guided step/ }).click();
  await expect(page.locator('[data-room="5"]')).toHaveClass(/v-here/);
  expect(await banner.innerText()).toBe(expected);
  await expect(page.locator("[aria-current=step]:visible")).toHaveCount(1);
});
test("hand suggestions are only applied after explicit confirmation", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".v-offer").first().click();
  for (let n = 0; n < 2; n++) {
    await page.locator(".v-commit .v-bright").click();
    await page.getByRole("button", { name: "Skip", exact: true }).click();
    await page.getByRole("button", { name: /Continue/ }).click();
  }
  await page.locator(".v-excess").click();
  await page.getByRole("button", { name: /Suggest 2/ }).click();
  await expect(page.locator(".v-card")).toHaveCount(9);
  await expect(page.locator(".v-trim [aria-pressed=true]")).toHaveCount(2);
  await page.getByRole("button", { name: /Discard 2 cards/ }).click();
  await expect(page.locator(".v-card")).toHaveCount(7);
});
test("final excess can be reviewed, cancelled and discarded while resolving the ninth turn", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".v-offer").first().click();
  for (let t = 1; t <= 8; t++) {
    if (t >= 3) {
      await page.locator(".v-excess").click();
      await page.getByRole("button", { name: /Suggest/ }).click();
      await page.locator("dialog .v-continue").click();
    }
    await page.locator(".v-commit .v-bright").click();
    await page.getByRole("button", { name: "Skip", exact: true }).click();
    await page.getByRole("button", { name: /Continue/ }).click();
  }
  const review = page.getByRole("button", { name: "Review finish" });
  await expect(review).toBeEnabled({ timeout: 1500 });
  await review.click();
  await page.getByRole("button", { name: "Keep playing" }).click();
  await expect(page.locator(".v-card")).toHaveCount(10);
  await review.click();
  await page.getByRole("button", { name: /Discard 3 and end/ }).click();
  await page.getByRole("button", { name: "Skip", exact: true }).click();
  await expect(page.locator("dialog")).toContainText("History unsettled");
  await expect(page.locator(".v-card")).toHaveCount(7);
});
