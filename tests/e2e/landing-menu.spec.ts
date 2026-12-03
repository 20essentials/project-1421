import { expect, test } from "@playwright/test";

test("mobile landing menu opens and closes from its floating button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/landing-page", { waitUntil: "domcontentloaded" });

  const consentReject = page.locator("[data-sl-consent] [data-consent-reject]");
  if (await consentReject.isVisible().catch(() => false)) {
    await consentReject.click();
  }

  const toggle = page.locator(".landing-menu-toggle");
  const menu = page.locator("#landing-menu");
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(menu).toHaveAttribute("data-open", "");
  await expect(menu.getByRole("link", { name: /Stefano/ })).toBeVisible();

  await page.getByRole("button", { name: "Chiudi menu" }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(menu).not.toHaveAttribute("data-open", "");
});
