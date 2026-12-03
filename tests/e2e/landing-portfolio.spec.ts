import { expect, test } from "@playwright/test";

const LIGHTBOX = ".pg-lightbox";
const LIGHTBOX_IMG = ".pg-lightbox__img";

interface RevealRecord {
  src: string | null;
  complete: boolean;
  naturalWidth: number;
}

async function trackReveals(page: import("@playwright/test").Page) {
  await page.evaluate(() => {
    const root = document.querySelector<HTMLElement>(".pg-lightbox");
    const img = root?.querySelector<HTMLImageElement>(".pg-lightbox__img");
    const bookkeeping = window as unknown as { __lightboxReveals?: RevealRecord[] };
    bookkeeping.__lightboxReveals = [];
    if (!root || !img) return;
    new MutationObserver(() => {
      if (root.hasAttribute("hidden")) return;
      bookkeeping.__lightboxReveals?.push({
        src: img.getAttribute("src"),
        complete: img.complete,
        naturalWidth: img.naturalWidth,
      });
    }).observe(root, { attributes: true, attributeFilter: ["hidden"] });
  });
}

async function reveal(page: import("@playwright/test").Page): Promise<RevealRecord> {
  const record = await page.evaluate(
    () => (window as unknown as { __lightboxReveals: RevealRecord[] }).__lightboxReveals.at(-1) ?? null,
  );
  expect(record).not.toBeNull();
  return record as RevealRecord;
}

test("el portfolio de la landing nunca revela la foto anterior ni una imagen sin decodificar", async ({
  page,
}) => {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      problems.push(`${message.type()}: ${message.text()}`);
    }
  });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/landing-page", { waitUntil: "domcontentloaded" });
  await page.locator("[data-sl-consent] [data-consent-reject]").click({ timeout: 3000 }).catch(() => {});

  const tiles = page.locator(".landing-tile");
  await expect(tiles).toHaveCount(16);
  await trackReveals(page);

  const lightbox = page.locator(LIGHTBOX);

  const openTile = async (index: number) => {
    const tile = tiles.nth(index);
    await tile.scrollIntoViewIfNeeded();
    const fullSrc = await tile.locator("img").getAttribute("data-full-src");
    expect(fullSrc).toBeTruthy();
    await tile.click();
    await expect(lightbox).toBeVisible();
    await expect(page.locator(LIGHTBOX_IMG)).toHaveAttribute("src", fullSrc!);
    return fullSrc!;
  };

  // Abre la primera foto: el overlay debe revelarse ya decodificado, no en blanco.
  const first = await openTile(0);
  const firstReveal = await reveal(page);
  expect(firstReveal.src).toBe(first);
  expect(firstReveal.complete).toBe(true);
  expect(firstReveal.naturalWidth).toBeGreaterThan(0);

  await page.keyboard.press("Escape");
  await expect(lightbox).toBeHidden();

  // Abre otra foto: al revelarse debe ser YA la nueva, no la anterior.
  const second = await openTile(1);
  expect(second).not.toBe(first);
  const secondReveal = await reveal(page);
  expect(secondReveal.src).toBe(second);
  expect(secondReveal.complete).toBe(true);
  expect(secondReveal.naturalWidth).toBeGreaterThan(0);

  await page.keyboard.press("Escape");
  await expect(lightbox).toBeHidden();

  expect(problems).toEqual([]);
});
