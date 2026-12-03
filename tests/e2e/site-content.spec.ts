import { expect, test } from "@playwright/test";

async function expectHeading(page: import("@playwright/test").Page, selector: string) {
  const heading = page.locator(selector).first();
  await expect(heading).toBeVisible();
  expect((await heading.innerText()).trim()).not.toBe("");
}

test.describe("CMS Single Item pages", () => {
  test("home renders its CMS sections without depending on the exact copy", async ({ page }) => {
    const response = await page.goto("/", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBeLessThan(500);

    await expectHeading(page, "main h1");
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator("#mi-presento")).toHaveCount(0);
    expect(await page.locator("main h2").count()).toBeGreaterThan(3);
    expect(await page.locator("main ol li").count()).toBeGreaterThanOrEqual(3);

    for (const href of ["/it/portfolio", "/it/il-mio-metodo", "/it/chi-sono", "/it/blog", "/it/faq"]) {
      await expect(page.locator(`main a[href="${href}"]`).first()).toBeVisible();
    }
  });

  test("il mio metodo renders its CMS body", async ({ page }) => {
    const response = await page.goto("/il-mio-metodo", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBeLessThan(500);

    await expectHeading(page, "main h1");
    const body = page.locator("main .site-content-body");
    await expect(body).toBeVisible();
    expect(await body.locator("h2, h3").count()).toBeGreaterThan(0);
  });

  test("legal page aligns its column and renders CMS lists as bullets", async ({ page }) => {
    const response = await page.goto("/legal/termini-e-condizioni", {
      waitUntil: "domcontentloaded",
    });
    expect(response?.status()).toBeLessThan(500);

    const header = page.locator("main header");
    const body = page.locator("main section.site-content-body");
    const note = page.locator("main section.site-content-body + p");

    const [headerBox, bodyBox, noteBox] = await Promise.all([
      header.boundingBox(),
      body.boundingBox(),
      note.boundingBox(),
    ]);
    expect(headerBox).not.toBeNull();
    expect(bodyBox).not.toBeNull();
    expect(noteBox).not.toBeNull();
    expect(Math.abs(headerBox!.x - bodyBox!.x)).toBeLessThan(1);
    expect(Math.abs(noteBox!.x - bodyBox!.x)).toBeLessThan(1);

    const list = body.locator("ul").first();
    await expect(list).toHaveCSS("list-style-type", "disc");
    await expect(list.locator("li").first()).toBeVisible();
  });

  test("chi sono renders its CMS body and artist link", async ({ page }) => {
    const response = await page.goto("/chi-sono", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBeLessThan(500);

    await expectHeading(page, "main h1");
    const body = page.locator("main .site-content-body");
    await expect(body).toBeVisible();
    expect(await body.locator("h2, h3").count()).toBeGreaterThan(0);
    await expect(body.locator("a").first()).toBeVisible();
    await expect(page.locator('main a[href*="singulart.com"]').first()).toBeVisible();
  });

  test("home shows the awards wall with ten seals and its CTA", async ({ page }) => {
    const response = await page.goto("/", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBeLessThan(500);

    const wall = page.locator("[data-awards-wall]");
    await expect(wall).toBeVisible();
    await expectHeading(page, "[data-awards-wall] h2");
    await expect(wall.locator("img")).toHaveCount(10);
    const columns = await wall
      .locator("ul")
      .evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(5);
    await expect(wall.locator('a[href="/it/awards"]')).toBeVisible();
  });

  test("404 renders the Wix CMS background image", async ({ page }) => {
    const response = await page.goto("/404", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBeLessThan(500);

    await expectHeading(page, "body h1");
    const image = page.locator("[data-tidal-fallback] img").first();
    await expect(image).toHaveAttribute("src", /static\.wixstatic\.com\/media\//);
    await image.evaluate(async (el) => {
      await (el as HTMLImageElement).decode();
    });
  });
});
