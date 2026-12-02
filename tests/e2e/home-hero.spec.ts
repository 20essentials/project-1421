import { expect, test } from "@playwright/test";

const eyebrow = "STEFANO LUNARDI | FOTOGRAFO DI MATRIMONI";

test("homepage hero is a single full-viewport scene with no snap track", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      problems.push(`${message.type()}: ${message.text()}`);
    }
  });

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".sw-scene")).toHaveCount(1);
  await expect(page.locator(".sw-scene .eyebrow")).toHaveText(eyebrow);
  await expect(page.locator(".sw-scene h1")).toBeVisible();

  const layout = await page.locator(".sw-scene").evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return { height: rect.height, viewport: window.innerHeight, rootHeight: el.parentElement?.parentElement?.getBoundingClientRect().height };
  });
  expect(Math.abs(layout.height - layout.viewport)).toBeLessThan(2);
  expect(layout.rootHeight).toBeLessThan(layout.viewport * 1.1);

  await page.waitForTimeout(500);
  expect(problems).toEqual([]);
});
