// Landing data selectors — pure, testable: which FAQ questions and which reviews
// the "sposi" landing quotes in the current locale, in display order.
import { LANDING_FAQ_SLUGS, LANDING_REVIEW_IDS } from "./landing-copy";
import type { FaqQuestion } from "@/features/faq/types";
import type { GalleryItem } from "@/features/portfolio/types";
import type { Locale } from "@/features/i18n/locale";
import type { Review } from "@/features/reviews/reviews";

/** The FAQ questions whose slug appears in the locale's slug list, in list order (missing ones skipped). */
export function pickFaqQuestions(questions: FaqQuestion[], locale: Locale): FaqQuestion[] {
  const slugs = LANDING_FAQ_SLUGS[locale] ?? [];
  const bySlug = new Map(questions.map((q) => [q.slug, q]));
  return slugs
    .map((slug) => bySlug.get(slug))
    .filter((q): q is FaqQuestion => Boolean(q));
}

/** The reviews whose id appears in the locale's id list, in list order (missing ones skipped). */
export function pickReviews(reviews: Review[], locale: Locale): Review[] {
  const ids = LANDING_REVIEW_IDS[locale] ?? [];
  const byId = new Map(reviews.map((r) => [r.id, r]));
  return ids
    .map((id) => byId.get(id))
    .filter((r): r is Review => Boolean(r));
}

/**
 * Evenly spaced images from a merged wedding gallery, for the landing's portfolio grid.
 * Keeps dashboard order (skips videos), samples the whole gallery instead of only its head,
 * and never repeats an item: `count` 0..items.length when possible.
 */
export function pickGallerySpread(items: GalleryItem[], count: number): GalleryItem[] {
  const images = items.filter((item) => item.kind === "image" && item.imageUrl);
  if (!images.length || count <= 0) return [];
  if (images.length <= count) return images;
  const step = images.length / count;
  const picked: GalleryItem[] = [];
  for (let i = 0; i < count; i++) {
    picked.push(images[Math.min(images.length - 1, Math.round(i * step))]);
  }
  return picked;
}
