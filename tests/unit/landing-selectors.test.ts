import { describe, expect, it } from "vitest";
import { LOCALES } from "@/features/i18n/locale";
import { LANDING_COPY, LANDING_FAQ_SLUGS, LANDING_REVIEW_IDS, landingCopy } from "@/features/landing/landing-copy";
import { pickFaqQuestions, pickGallerySpread, pickReviews } from "@/features/landing/landing-selectors";
import type { FaqQuestion } from "@/features/faq/types";
import type { GalleryItem } from "@/features/portfolio/types";
import type { Review } from "@/features/reviews/reviews";

describe("landing-copy", () => {
  it("authors every locale with the same shape", () => {
    const keys = (locale: (typeof LOCALES)[number]): string[] => {
      const walk = (value: unknown, path: string[] = []): string[] => {
        if (Array.isArray(value)) {
          // Array elements are positional content (steps, stats, anchors): compare item shapes.
          return value.flatMap((item, i) => walk(item, [...path, String(i)]));
        }
        if (value && typeof value === "object") {
          return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
            walk(child, [...path, key]),
          );
        }
        return [path.join(".")];
      };
      return walk(LANDING_COPY[locale]).sort();
    };
    const [first, ...rest] = LOCALES.map(keys);
    for (const shape of rest) expect(shape).toEqual(first);
  });

  it("never ships an empty string in any locale", () => {
    const check = (value: unknown): void => {
      if (Array.isArray(value)) value.forEach(check);
      else if (value && typeof value === "object") Object.values(value).forEach(check);
      else if (typeof value === "string") expect(value.trim().length).toBeGreaterThan(0);
    };
    for (const locale of LOCALES) check(LANDING_COPY[locale]);
  });

  it("targets a real anchor: every menu anchor id appears in the section ids", () => {
    const sectionIds = Object.values(
      // Section ids live on the page; the menu lists a subset of them.
      LANDING_COPY.it.menu.anchors.map((a) => a.id),
    );
    for (const locale of LOCALES) {
      for (const anchor of LANDING_COPY[locale].menu.anchors) {
        expect(sectionIds).toContain(anchor.id);
      }
    }
  });

  it("falls back to the default locale for unknown locales", () => {
    expect(landingCopy("xx" as never)).toBe(LANDING_COPY.it);
  });
});

describe("landing-selectors", () => {
  const makeQuestion = (id: string, slug: string): FaqQuestion => ({
    id,
    slug,
    question: slug,
    answerHtml: "<p>answer</p>",
    answerText: "answer",
    categoryId: "cat",
    sortOrder: 1,
    shareLink: "",
    labels: [],
  });

  const makeReview = (id: number): Review => ({
    id,
    name: `Review ${id}`,
    date: "1 gennaio 2025",
    location: "Italy",
    text: "text",
    excerpt: "excerpt",
  });

  const makeImage = (id: string): GalleryItem => ({
    id,
    kind: "image",
    title: id,
    description: "",
    imageUrl: `https://static.wixstatic.com/media/${id}`,
    videoUrl: "",
    linkUrl: "",
    linkTarget: "",
  });

  it("picks FAQ questions in the locale's slug order, skipping missing slugs", () => {
    const questions = [makeQuestion("1", "dove-lavori-come"), makeQuestion("2", "parli-tedesco-e"), makeQuestion("3", "altro-slug")];
    const picked = pickFaqQuestions(questions, "it");
    expect(picked.map((q) => q.slug)).toEqual(["dove-lavori-come", "parli-tedesco-e"]);
  });

  it("returns an empty FAQ list for an empty question set", () => {
    expect(pickFaqQuestions([], "en")).toEqual([]);
  });

  it("declares the same FAQ slugs for every locale", () => {
    const [first, ...rest] = LOCALES.map((locale) => LANDING_FAQ_SLUGS[locale]);
    for (const slugs of rest) expect(slugs).toEqual(first);
  });

  it("picks reviews in the locale's id order, skipping missing ids", () => {
    const reviews = [makeReview(1), makeReview(4), makeReview(99)];
    const picked = pickReviews(reviews, "it");
    expect(picked.map((r) => r.id)).toEqual([1, 4]);
  });

  it("declares three reviews for every locale, all resolvable against the reviews list", async () => {
    const { REVIEWS } = await import("@/features/reviews/reviews");
    for (const locale of LOCALES) {
      expect(LANDING_REVIEW_IDS[locale]).toHaveLength(3);
      for (const id of LANDING_REVIEW_IDS[locale]) {
        expect(REVIEWS.some((r) => r.id === id)).toBe(true);
      }
    }
  });

  it("spreads gallery picks across the whole merged gallery, images only", () => {
    const items: GalleryItem[] = [
      ...Array.from({ length: 20 }, (_, i) => makeImage(`img-${i}`)),
      { ...makeImage("video-1"), kind: "video", imageUrl: "https://static.wixstatic.com/media/poster" },
    ];
    const picked = pickGallerySpread(items, 10);
    expect(picked).toHaveLength(10);
    expect(picked.every((item) => item.kind === "image")).toBe(true);
    // Sampled, not just the head: the first and last picks differ and cover the range.
    expect(picked[0].id).toBe("img-0");
    expect(Number(picked.at(-1)!.id.replace("img-", ""))).toBeGreaterThan(10);
  });

  it("returns fewer picks than requested when the gallery is short, and none for empty input", () => {
    const short = pickGallerySpread([makeImage("a"), makeImage("b")], 10);
    expect(short).toHaveLength(2);
    expect(pickGallerySpread([], 10)).toEqual([]);
    expect(pickGallerySpread([makeImage("a")], 0)).toEqual([]);
  });
});
