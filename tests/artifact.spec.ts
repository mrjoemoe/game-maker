import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
test("standalone file runs entirely offline", async ({ page, context }) => {
  await context.setOffline(true);
  await page.goto(pathToFileURL("dist/The-Thirteenth-Bell.html").href + "?classic");
  await page.getByTestId("room4").click();
  await page.getByTestId("go:4").click();
  await page.getByTestId("cardprimer").click();
  await page.getByTestId("put:primer").click();
  await page.getByTestId("end").click();
  await page.getByTestId("skip").click();
  await expect(page.locator(".roster .filled").first()).toBeVisible();
});
