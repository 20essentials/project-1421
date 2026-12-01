import { describe, expect, it } from "vitest";
import { LOCALES } from "@/features/i18n/locale";
import { blogUi, BLOG_UI } from "@/features/blog/blog-ui-copy";
import { postMetaLine } from "@/features/blog/posts-core";

describe("BLOG_UI", () => {
  it("covers every locale with all fields non-empty", () => {
    for (const locale of LOCALES) {
      const copy = BLOG_UI[locale];
      for (const [key, value] of Object.entries(copy)) {
        expect([locale, key].join("/"), `${locale}.${key}`).not.toBe("");
        expect(String(value).length, `${locale}.${key}`).toBeGreaterThan(0);
      }
    }
  });

  it("keeps the Italian base rendering as shipped (min read, Comments…)", () => {
    const it_ = blogUi("it");
    expect(it_.minRead).toBe("min read");
    expect(it_.relatedPosts).toBe("Altri racconti");
    expect(it_.commentsHeading).toBe("Comments");
    expect(it_.like).toBe("Like");
  });

  it("leaves no shipped English UI strings in the translated locales", () => {
    for (const locale of ["es", "de"] as const) {
      const copy = blogUi(locale);
      expect(copy.minRead).not.toMatch(/min read/);
      expect(copy.commentsHeading).not.toBe("Comments");
      expect(copy.writeComment).not.toBe("Write a comment…");
      expect(copy.beFirst).not.toBe("Be the first to comment.");
      expect(copy.showReplyMany).toContain("{n}");
    }
    // English IS the shipped string set: only the heading differs from the Italian base.
    const en = blogUi("en");
    expect(en.minRead).toBe("min read");
    expect(en.relatedPosts).toBe("More stories");
  });

  it("falls back to the Italian base copy for unknown locales", () => {
    expect(blogUi(null)).toBe(BLOG_UI.it);
    expect(blogUi("fr" as never).relatedPosts).toBe("Altri racconti");
  });

  it("postMetaLine honours the localized suffix", () => {
    const post = { dateLabel: "Nov 30, 2026", minutesToRead: 4 };
    expect(postMetaLine(post)).toBe("Nov 30, 2026 · 4 min read");
    expect(postMetaLine(post, blogUi("es").minRead)).toBe("Nov 30, 2026 · 4 min de lectura");
    expect(postMetaLine(post, blogUi("de").minRead)).toBe("Nov 30, 2026 · 4 Min. Lesezeit");
  });
});
