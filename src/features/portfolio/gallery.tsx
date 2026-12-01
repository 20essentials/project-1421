import { DEFAULT_LOCALE, type Locale } from "@/features/i18n/locale";
import { localizedHref } from "@/features/i18n/localized-path";
import { imgFitAttrs } from "@/shared/media";
import type { ProjectSummary } from "@/features/portfolio/types";

export default function Gallery(props: { projects?: ProjectSummary[]; locale?: Locale; labels?: Record<string, string> }) {
  const locale = props.locale ?? DEFAULT_LOCALE;
  const label = (key: string, fallback: string) => props.labels?.[key] || fallback;
  const projects = props.projects ?? [];

  if (projects.length === 0) {
    return <p className="mt-10 text-center text-sm text-muted-foreground">{label("noProjects", "Nessun progetto ancora pubblicato.")}</p>;
  }

  return (
    <div className="mt-10 columns-1 gap-6 sm:columns-2 sm:gap-8">
      {projects.map((p) => (
        <a key={p.id} href={localizedHref(locale, `/projects/${p.slug}`)} className="group mb-8 block min-w-0 break-inside-avoid no-underline">
          {p.imageUrl ? (
            <div className="overflow-hidden bg-secondary">
              <img
                {...imgFitAttrs(p.imageUrl, "(min-width: 640px) 50vw, 100vw")}
                alt={p.title}
                className="block h-auto w-full transition-transform duration-700 group-hover:scale-103"
              />
            </div>
          ) : (
            <div className="h-48 bg-secondary" />
          )}
          <h2 className="font-display mt-4 break-words text-2xl font-medium text-foreground transition-colors group-hover:text-accent sm:text-3xl">
            {p.title}
          </h2>
          {p.description && <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{p.description}</p>}
        </a>
      ))}
    </div>
  );
}
