import { useEffect } from "react";
import { GalleryLink, GalleryMedia } from "@/features/portfolio/gallery-media";
import type { GalleryItem } from "@/features/portfolio/types";

export default function PortfolioGallery({ items, labels }: { items: GalleryItem[]; labels?: Record<string, string> }) {
  const label = (key: string, fallback: string) => labels?.[key] || fallback;

  useEffect(() => {
    let cancelled = false;
    void import("@/features/home/photo-grid-zoom").then(({ mountPhotoZoom }) => {
      if (!cancelled) mountPhotoZoom({ grid: ".pg-gallery-grid", tile: ".pg-gallery-tile" });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <div className="pg-gallery-grid mt-10 columns-1 gap-4 sm:columns-2 sm:gap-6 lg:columns-3">
        {items.map((item) => {
          const media = (
            <div className="overflow-hidden bg-secondary">
              <GalleryMedia item={item} className="block h-auto w-full transition-transform duration-700 hover:scale-103" />
            </div>
          );
          return (
            <figure key={item.id} className="mb-4 break-inside-avoid sm:mb-6">
              {item.kind === "image" && !item.linkUrl ? (
                <button
                  type="button"
                  className="pg-gallery-tile block w-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  aria-label={`${item.title || label("openImage", "Fotografia")} — ${label("openImageHint", "Apri a schermo intero")}`}
                  aria-haspopup="dialog"
                >
                  {media}
                </button>
              ) : (
                <GalleryLink item={item}>{media}</GalleryLink>
              )}
            </figure>
          );
        })}
      </div>

      <div className="pg-lightbox" role="dialog" aria-modal="true" aria-label={label("lightboxLabel", "Fotografia")} hidden>
        <img className="pg-lightbox__img" alt="" decoding="async" />
        <button type="button" className="pg-lightbox__close" aria-label={label("closeImage", "Chiudi l'immagine a schermo intero")}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </>
  );
}
