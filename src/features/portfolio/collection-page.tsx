import PortfolioGallery from "@/features/portfolio/portfolio-gallery";
import type { CollectionSummary, GalleryItem } from "@/features/portfolio/types";

export default function CollectionPage(props: {
  collection: CollectionSummary;
  items: GalleryItem[];
  galleryError?: boolean;
  labels?: Record<string, string>;
}) {
  const label = (key: string, fallback: string) => props.labels?.[key] || fallback;

  return (
    <div className="mx-auto max-w-7xl px-6">
      <header className="border-b border-border pb-10 text-center">
        <h1 className="font-display text-4xl font-medium sm:text-5xl">{props.collection.title}</h1>
        {props.collection.description && (
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">{props.collection.description}</p>
        )}
      </header>

      {props.galleryError && (
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {label("galleryLoadError", "Non è stato possibile caricare alcune immagini. Riprova tra poco.")}
        </p>
      )}

      {props.items.length === 0 && (
        <p className="mt-10 text-center text-sm text-muted-foreground">{label("noImages", "Nessuna immagine pubblicata ancora in questa collezione.")}</p>
      )}

      {props.items.length > 0 && <PortfolioGallery items={props.items} labels={props.labels} />}
    </div>
  );
}
