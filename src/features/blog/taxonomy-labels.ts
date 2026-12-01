// Render-time localization for the blog taxonomy. Wix Blog categories/tags are single entities
// shared by every locale (no per-language copies — creating them leaves duplicates and breaks the
// feed's post counts), so the display label is translated here, keyed by the stable slug. A slug
// not in the maps — a category/tag the owner added later — falls back to the stored label; the
// Italian locale always renders the stored label so dashboard renames win on the base site.
import { DEFAULT_LOCALE, type Locale } from "@/features/i18n/locale";

const CATEGORY_LABELS: Record<string, Record<Exclude<Locale, "it">, string>> = {
  consigli: { es: "Consejos", en: "Advice", de: "Tipps" },
  "il-metodo": { es: "El método", en: "The method", de: "Die Methode" },
  "metodo--filosofia": { es: "Método y filosofía", en: "Method & philosophy", de: "Methode & Philosophie" },
  "consigli-per-le-coppie": { es: "Consejos para parejas", en: "Advice for couples", de: "Tipps für Paare" },
  video: { es: "Vídeo", en: "Video", de: "Video" },
};

const TAG_LABELS: Record<string, Record<Exclude<Locale, "it">, string>> = {
  "fotografia-candid": { es: "fotografía candid", en: "candid photography", de: "Candid-Fotografie" },
  "stile-editoriale": { es: "estilo editorial", en: "editorial style", de: "editorialer Stil" },
  "bianco-e-nero": { es: "blanco y negro", en: "black and white", de: "Schwarzweiß" },
  "foto-di-gruppo": { es: "foto de grupo", en: "group photo", de: "Gruppenfoto" },
  analogico: { es: "analógico", en: "analog", de: "analog" },
  "fotografo-di-matrimonio": { es: "fotógrafo de bodas", en: "wedding photographer", de: "Hochzeitsfotograf" },
  consigli: { es: "consejos", en: "advice", de: "Tipps" },
  metodo: { es: "método", en: "method", de: "Methode" },
  preventivo: { es: "presupuesto", en: "quote", de: "Angebot" },
};

export function categoryLabel(slug: string, storedLabel: string, locale: Locale | null): string {
  if (!locale || locale === DEFAULT_LOCALE) return storedLabel;
  const entry = CATEGORY_LABELS[slug] as Record<Locale, string> | undefined;
  return entry?.[locale] ?? storedLabel;
}

export function tagLabel(slug: string, storedLabel: string, locale: Locale | null): string {
  if (!locale || locale === DEFAULT_LOCALE) return storedLabel;
  const entry = TAG_LABELS[slug] as Record<Locale, string> | undefined;
  return entry?.[locale] ?? storedLabel;
}
