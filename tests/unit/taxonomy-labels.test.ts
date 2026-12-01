import { describe, expect, it } from "vitest";
import { categoryLabel, tagLabel } from "@/features/blog/taxonomy-labels";

describe("categoryLabel / tagLabel", () => {
  it("renders the stored label for the Italian base and unknown slugs", () => {
    expect(categoryLabel("consigli", "Consigli", "it")).toBe("Consigli");
    expect(categoryLabel("consigli", "Consigli", null)).toBe("Consigli");
    expect(categoryLabel("nueva-categoria", "Nueva categoría", "es")).toBe("Nueva categoría");
    expect(tagLabel("nuovo-tag", "nuevo tag", "de")).toBe("nuevo tag");
  });

  it("translates the known categories in every other locale", () => {
    expect(categoryLabel("consigli", "Consigli", "es")).toBe("Consejos");
    expect(categoryLabel("consigli", "Consigli", "en")).toBe("Advice");
    expect(categoryLabel("consigli", "Consigli", "de")).toBe("Tipps");
    expect(categoryLabel("metodo--filosofia", "Metodo & Filosofia", "de")).toBe("Methode & Philosophie");
  });

  it("translates the known tags in every other locale", () => {
    expect(tagLabel("bianco-e-nero", "bianco e nero", "es")).toBe("blanco y negro");
    expect(tagLabel("fotografo-di-matrimonio", "fotografo di matrimonio", "en")).toBe("wedding photographer");
    expect(tagLabel("preventivo", "preventivo", "de")).toBe("Angebot");
  });

  it("keeps neutral tags as stored", () => {
    expect(tagLabel("wedding-film", "wedding film", "es")).toBe("wedding film");
    expect(tagLabel("fine-art", "fine art", "en")).toBe("fine art");
  });
});
