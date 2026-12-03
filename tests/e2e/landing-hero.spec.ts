import { expect, test } from "@playwright/test";

test("landing hero is a full-viewport cover image with the copy over it", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      problems.push(`${message.type()}: ${message.text()}`);
    }
  });

  await page.goto("/landing-page", { waitUntil: "domcontentloaded" });

  const hero = page.locator(".landing-hero");
  await expect(hero).toHaveCount(1);
  await expect(hero.locator(".eyebrow")).toBeVisible();
  await expect(hero.locator("h1")).toBeVisible();
  await expect(hero.getByRole("link", { name: /./ })).toHaveAttribute("href", "#modulo");

  const effect = hero.locator("img-auto-parallax");
  await expect(effect).toHaveCount(1);
  await expect(effect).toHaveAttribute(
    "src-depth",
    /^https:\/\/static\.wixstatic\.com\/media\/.+\.png$/,
  );

  await expect
    .poll(() =>
      effect.evaluate((el) => {
        const img = el.shadowRoot?.querySelector("img") ?? el.querySelector("img");
        return Boolean(img && img.complete && img.naturalWidth > 0);
      }),
    )
    .toBe(true);

  const layout = await hero.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const host = el.querySelector("img-auto-parallax");
    return {
      height: rect.height,
      viewport: window.innerHeight,
      imageCovers: Boolean(host && getComputedStyle(host).objectFit === "cover"),
    };
  });
  expect(Math.abs(layout.height - layout.viewport)).toBeLessThan(2);
  expect(layout.imageCovers).toBe(true);

  // Chromium runs with SwiftShader WebGPU here, so the component upgrades and the
  // depth effect reaches its ready state. "error" means the depth map or GPU failed.
  await expect(effect).toHaveAttribute("data-state", "ready", { timeout: 20_000 });

  expect(problems).toEqual([]);
});
