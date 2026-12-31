import { test, expect } from "@playwright/test";
import { solutions } from "../src/routes";
import { missions } from "../src/content";
for (const [i, route] of solutions.entries())
  test("solve " + missions[i].title, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.goto("/?classic");
    await expect(
      page.getByText("Grand Hall", { exact: true }).first(),
    ).toBeVisible({ timeout: 2000 });
    if (i) {
      await page.getByTestId("games").click();
      await page.getByTestId("mission" + i).click();
      await page.getByTestId("start").click();
    }
    for (const [t, actions] of route.entries()) {
      for (const id of actions) {
        const [kind, key] = id.split(":");
        if (kind === "go") await page.getByTestId("room" + key).click();
        else if (kind === "put") await page.getByTestId("card" + key).click();
        else await page.locator(".room.here").click();
        await page.getByTestId(id).click();
      }
      if (t === 4) await page.reload();
      await page.getByTestId("end").click();
      await page.getByTestId("skip").click();
    }
    await expect(
      page.getByText("History restored", { exact: true }),
    ).toBeVisible();
    expect(errors).toEqual([]);
    await page.reload();
    await expect(
      page.getByText("History restored", { exact: true }),
    ).toBeVisible();
    await page.getByTestId("retry").click();
    await expect(page.getByTestId("cardprimer")).toBeVisible();
  });

test("hand and actions remain visible across screen sizes", async ({
  page,
}) => {
  await page.goto("/?classic");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [1920, 1080],
    [1440, 900],
    [1366, 768],
    [1024, 768],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(
      page.getByTestId("cardprimer").locator("strong"),
    ).toBeInViewport({ ratio: 1 });
    await expect(page.getByTestId("end")).toBeInViewport({ ratio: 1 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.screenshot({
      path: "test-results/layout-" + width + ".png",
      fullPage: true,
    });
  }
});
test("inspect eras, undo, step through and replay the house", async ({
  page,
}) => {
  await page.goto("/?classic");
  await page
    .getByRole("button", { name: /Future.*1905/ })
    .first()
    .click();
  await page.getByTestId("room4").click();
  await expect(page.getByTestId("go:4")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByTestId("end").click();
  await page.getByTestId("room4").click();
  await page.getByTestId("go:4").click();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByTestId("room5")).toHaveClass(/here/);
  await page.getByTestId("end").click();
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByRole("button", { name: "Step" }).click();
  const rolls = await page.locator(".roll").allTextContents();
  expect(rolls).toHaveLength(12);
  await page.getByTestId("skip").click();
  await page.getByRole("button", { name: "History" }).click();
  await page.getByText("Replay turn").click();
  expect(await page.locator(".roll").allTextContents()).toEqual(rolls);
});
test("hover reveals movement cost and keyboard opens the rules", async ({
  page,
}) => {
  await page.goto("/?classic");
  await page.getByTestId("room4").hover();
  await expect(page.getByRole("tooltip")).toContainText("1 action to walk");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.getByRole("button", { name: "Rules" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toContainText("Teach the past");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
