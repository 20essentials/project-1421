import { expect, test } from "@playwright/test";

const SCENES = ".demo-scene";

test.describe("dimostrazione parallax", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/dimostrazione", { waitUntil: "domcontentloaded" });
  });

  test("renders seven portfolio scenes with a heading and a Wix image", async ({ page }) => {
    const scenes = page.locator(SCENES);
    await expect(scenes).toHaveCount(7);

    for (let index = 0; index < 7; index += 1) {
      const scene = scenes.nth(index);
      await expect(scene.locator("h2")).toHaveCount(1);
      await expect(scene.locator("img")).toHaveAttribute(
        "src",
        /static\.wixstatic\.com\/media\/600582_[^/]+\.avif/,
      );
    }

    await expect(page.locator(".demo-rail a")).toHaveCount(7);
  });

  test("prioritizes only the first scene image", async ({ page }) => {
    const images = page.locator(`${SCENES} img`);
    await expect(images.nth(0)).toHaveAttribute("loading", "eager");
    await expect(images.nth(0)).toHaveAttribute("fetchpriority", "high");

    for (let index = 1; index < 7; index += 1) {
      await expect(images.nth(index)).toHaveAttribute("loading", "lazy");
      await expect(images.nth(index)).not.toHaveAttribute("fetchpriority");
    }
  });

  test("moves the scene image as it scrolls", async ({ page }) => {
    const scene = page.locator(SCENES).nth(0);
    const image = scene.locator("img");
    await scene.scrollIntoViewIfNeeded();

    const before = await image.evaluate((element) => getComputedStyle(element).transform);
    await page.mouse.wheel(0, 500);
    await expect
      .poll(() => image.evaluate((element) => getComputedStyle(element).transform), { timeout: 3000 })
      .not.toBe(before);
  });
});

test.describe("dimostrazione translations", () => {
  const cases = [
    { locale: "it", lang: "it-IT", h1: "Il portfolio, in movimento", scene: "Il primo sguardo", rail: "Vai a una scena della dimostrazione", cta: "Apri il portfolio" },
    { locale: "es", lang: "es-ES", h1: "El portfolio, en movimiento", scene: "La primera mirada", rail: "Ir a una escena de la demostración", cta: "Abrir el portfolio" },
    { locale: "en", lang: "en-US", h1: "The portfolio, in motion", scene: "The first glance", rail: "Go to a scene in the demonstration", cta: "Open the portfolio" },
    { locale: "de", lang: "de-DE", h1: "Das Portfolio in Bewegung", scene: "Der erste Blick", rail: "Zu einer Szene der Demonstration springen", cta: "Portfolio öffnen" },
  ];

  for (const { locale, lang, h1, scene, rail, cta } of cases) {
    test(`renders the ${locale} copy`, async ({ page }) => {
      await page.goto(`/${locale}/dimostrazione`, { waitUntil: "domcontentloaded" });
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page.locator("main h1")).toHaveText(h1);
      await expect(page.locator(`${SCENES} h2`).first()).toHaveText(scene);
      await expect(page.locator(".demo-rail")).toHaveAttribute("aria-label", rail);
      await expect(page.getByRole("link", { name: cta, exact: true })).toBeVisible();
    });
  }
});
