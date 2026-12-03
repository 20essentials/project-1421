import { describe, expect, it } from "vitest";
import { LOCALES } from "@/features/i18n/locale";
import { DEMO_PARALLAX_COPY } from "@/features/parallax/demo-parallax-copy";

describe("DEMO_PARALLAX_COPY", () => {
  const base = DEMO_PARALLAX_COPY.it;

  it("covers every locale with the same seven-scene shape as Italian", () => {
    for (const locale of LOCALES) {
      const copy = DEMO_PARALLAX_COPY[locale];
      expect(copy.scenes).toHaveLength(base.scenes.length);
      expect(copy.seoTitle).not.toBe("");
      expect(copy.seoDescription).not.toBe("");
      expect(copy.page.eyebrow).not.toBe("");
      expect(copy.page.title).not.toBe("");
      expect(copy.page.intro).not.toBe("");
      expect(copy.railLabel).not.toBe("");
      expect(copy.sceneLabel).not.toBe("");
      expect(copy.scroll).not.toBe("");
      expect(copy.outro.eyebrow).not.toBe("");
      expect(copy.outro.title).not.toBe("");
      expect(copy.outro.text).not.toBe("");
      expect(copy.outro.cta).not.toBe("");
      for (const scene of copy.scenes) {
        expect(scene.collection).not.toBe("");
        expect(scene.title).not.toBe("");
        expect(scene.text).not.toBe("");
        expect(scene.alt).not.toBe("");
      }
    }
  });

  it("leaves no Italian page, scene or outro copy in the translated locales", () => {
    const italianPhrases = [
      base.seoTitle,
      base.seoDescription,
      base.page.eyebrow,
      base.page.title,
      base.page.intro,
      base.railLabel,
      base.sceneLabel,
      base.scroll,
      base.outro.eyebrow,
      base.outro.title,
      base.outro.text,
      base.outro.cta,
      ...base.scenes.flatMap((scene) => [scene.collection, scene.title, scene.text, scene.alt]),
    ];
    for (const locale of ["es", "en", "de"] as const) {
      const serialized = JSON.stringify(DEMO_PARALLAX_COPY[locale]);
      for (const phrase of italianPhrases) expect(serialized).not.toContain(phrase);
    }
  });
});
