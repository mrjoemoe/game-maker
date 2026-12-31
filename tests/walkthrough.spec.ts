import { test, expect } from "@playwright/test";
import { solutions } from "../src/routes";

test.use({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 390, height: 664 },
});

test("read every step, practice separately, undo, resume and return to the original save", async ({
  page,
}) => {
  await page.goto("/?classic");
  const tap = (id: string) => page.getByTestId(id).tap();
  await tap("room8");
  await tap("go:8");
  const original = await page.evaluate(() =>
    localStorage.getItem("blackwood-solo-v2"),
  );
  await page
    .getByRole("button", { name: "Walkthrough", exact: true })
    .tap({ timeout: 1600 });
  await expect(page.locator("dialog ol li")).toHaveCount(22);
  await expect(page.locator("dialog ol li").first()).toContainText(
    "Walk to the Library",
  );
  await expect(page.locator("dialog ol li").nth(1)).toContainText(
    "Weaving primer",
  );
  await page.getByRole("button", { name: "Play along" }).tap();
  await expect(page.locator(".status")).toContainText("Step 1");
  await expect(page.getByTestId("end")).toBeDisabled();
  await tap("room3");
  await expect(page.getByTestId("go:3")).toHaveCount(0);
  await page.getByRole("button", { name: "Close" }).tap();
  await tap("room4");
  await tap("go:4");
  await expect(page.locator(".status")).toContainText("Step 2");
  await page.getByRole("button", { name: "Undo" }).tap();
  await expect(page.locator(".status")).toContainText("Step 1");
  await tap("room4");
  await tap("go:4");
  await page.reload();
  await expect(page.getByTestId("cardprimer")).toHaveAttribute(
    "aria-current",
    "step",
  );
  await tap("games");
  await page.getByRole("button", { name: "Return to my game" }).tap();
  await expect(page.getByTestId("room8")).toHaveClass(/here/);
  expect(
    await page.evaluate(() => localStorage.getItem("blackwood-solo-v2")),
  ).toBe(original);
  await page.getByRole("button", { name: "Undo" }).tap();
  await expect(page.getByTestId("room5")).toHaveClass(/here/);
});

for (const [mission, slug] of [
  "dress",
  "library",
  "garden",
  "bell",
].entries()) {
  test(
    "complete " + slug + " using only highlighted steps",
    async ({ page }) => {
      await page.goto("/?classic#walkthrough/" + slug);
      const next = page.locator('main [aria-current="step"]');
      let n = 0;
      for (const [i, moves] of solutions[mission].entries()) {
        if (i === 4) await page.reload();
        for (const id of moves) {
          await expect(page.locator(".status")).toContainText("Step " + ++n, {
            timeout: 1500,
          });
          await next.tap();
          const action = page.locator('dialog [aria-current="step"]');
          await expect(action).toHaveAttribute("data-testid", id);
          await action.tap();
        }
        await expect(next).toHaveAttribute("data-testid", "end");
        await next.tap();
        await expect(next).toHaveAttribute("data-testid", "skip");
        await next.tap();
        n++;
      }
      await expect(page.getByRole("dialog")).toContainText(
        "Walkthrough complete",
      );
      await expect(page.locator("dialog .met")).toHaveCount(3);
      await page.getByTestId("retry").tap();
      await expect(page.locator(".status")).toContainText("Step 1");
    },
  );
}
