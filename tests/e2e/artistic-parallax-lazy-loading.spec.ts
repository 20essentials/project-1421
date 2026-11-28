import { expect, test } from "@playwright/test";

const GALLERY = "[data-gallery]";

test("home artistic gallery defers both layers and keeps them unprioritized after rotation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/it/", { waitUntil: "domcontentloaded" });

  const gallery = page.locator(GALLERY);
  await gallery.scrollIntoViewIfNeeded();

  const layers = gallery.locator("[data-layer]");
  await expect(gallery).not.toHaveAttribute("data-priority");
  await expect(layers).toHaveCount(2);

  for (let index = 0; index < 2; index += 1) {
    const layer = layers.nth(index);
    await expect(layer).toHaveAttribute("loading", "lazy");
    await expect(layer).not.toHaveAttribute("fetchpriority");
  }

  await expect
    .poll(
      async () => layers.nth(1).evaluate((element) => element.classList.contains("is-active")),
      { timeout: 8000 },
    )
    .toBe(true);

  for (let index = 0; index < 2; index += 1) {
    await expect(layers.nth(index)).not.toHaveAttribute("fetchpriority");
  }
});

test("fine-art artistic gallery keeps its hero image eager and prioritized", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/it/fine-art", { waitUntil: "domcontentloaded" });

  const gallery = page.locator(GALLERY);
  await gallery.scrollIntoViewIfNeeded();

  const layers = gallery.locator("[data-layer]");
  await expect(gallery).toHaveAttribute("data-priority", "true");
  await expect(layers).toHaveCount(2);
  await expect(layers.nth(0)).not.toHaveAttribute("loading");
  await expect(layers.nth(0)).toHaveAttribute("fetchpriority", "high");
  await expect(layers.nth(1)).not.toHaveAttribute("loading");
  await expect(layers.nth(1)).toHaveAttribute("fetchpriority", "low");
});
