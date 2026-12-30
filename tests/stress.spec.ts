import { test, expect, type Page } from "@playwright/test";
import { solutions } from "../src/routes";
async function deal(page: Page, seed: number, mission = 0) {
  await page.goto("/");
  await page.getByTestId("games").click();
  await page.getByTestId("mission" + mission).click();
  await page.locator("input").fill(String(seed));
  await page.getByTestId("start").click();
}
async function choose(page: Page, id: string) {
  const [kind, k] = id.split(":");
  if (kind === "go") await page.getByTestId("room" + k).click();
  else if (kind === "put") await page.getByTestId("card" + k).click();
  else await page.locator(".room.here").click();
  await page.getByTestId(id).click();
}
async function turn(page: Page, keys: string[]) {
  for (const id of keys) await choose(page, id);
  await page.getByTestId("end").click();
  await page.getByTestId("skip").click();
}
test("617: overlooked kit, use a neighbouring room, finish and review from the Past", async ({
  page,
}) => {
  await deal(page, 617);
  for (const moves of solutions[0].slice(0, 5)) await turn(page, moves);
  await choose(page, "take:vol3");
  await expect(page.locator(".status")).toContainText(/kit/i, {
    timeout: 1000,
  });
  await turn(page, []);
  await expect(page.getByTestId("room4")).toHaveAccessibleName(
    /Writing kit.*Present/,
  );
  await page.getByTestId("cardvol3").click();
  await expect(page.getByTestId("put:vol3")).toBeDisabled();
  await expect(page.getByRole("dialog")).toContainText("Study");
  await page.keyboard.press("Escape");
  await turn(page, ["go:8", "put:vol3", "boost:0", "put:invite"]);
  await turn(page, ["go:9", "put:loom", "put:silk"]);
  await page.locator(".room.here").click();
  const prep = page.getByTestId("prep:0");
  if (await prep.count()) await prep.click();
  else await page.keyboard.press("Escape");
  await turn(page, []);
  await expect(page.getByRole("dialog")).toContainText("History restored");
  await page.keyboard.press("Escape");
  await page.locator(".e0").click();
  await page.getByTestId("end").click();
  await expect(page.locator("dialog .met")).toHaveCount(3);
});
test("undoing research warns about an uncollected book, cancelling keeps it", async ({
  page,
}) => {
  await deal(page, 416);
  await turn(page, solutions[0][0]);
  await turn(page, solutions[0][1]);
  await choose(page, "take:notes");
  await expect(page.getByRole("dialog")).toContainText("Practical Weaving", {
    timeout: 1000,
  });
  await page.keyboard.press("Escape");
  await choose(page, "take:vol2");
  await expect(page.getByTestId("cardvol2")).toBeVisible();
});
test("416: stepping through every room ends with the actual discoveries", async ({
  page,
}) => {
  await deal(page, 416);
  await turn(page, solutions[0][0]);
  await page.getByRole("button", { name: "History" }).click();
  await page.getByText("Replay turn").first().click();
  await page.getByRole("button", { name: "Pause" }).click();
  for (let i = 0; i < 12; i++)
    await page.getByRole("button", { name: "Step", exact: true }).click();
  await expect(page.locator(".playbar")).toContainText("Alice", {
    timeout: 1000,
  });
  await page.locator(".person").first().click();
  await expect(page.getByRole("dialog")).toContainText(
    "Alice learned Weaving I.",
  );
});
