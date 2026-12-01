import { describe, expect, it } from "vitest";
import { mergeGalleries, visibleProjects } from "@/features/portfolio/portfolio-core";
import type { GalleryItem } from "@/features/portfolio/types";

const imgSrc = () => "https://example.test/cover.jpg";
const videoSrc = () => null;

const item = (id: string): GalleryItem => ({
  id,
  kind: "image",
  title: id,
  description: "",
  imageUrl: `https://example.test/${id}.jpg`,
  videoUrl: null,
  linkUrl: null,
  linkTarget: null,
});

describe("mergeGalleries", () => {
  it("keeps project order and drops duplicate media ids", () => {
    const result = mergeGalleries([[item("a"), item("b")], [item("b"), item("c")]]);
    expect(result.map((i) => i.id)).toEqual(["a", "b", "c"]);
  });

  it("returns an empty gallery when no project has media", () => {
    expect(mergeGalleries([])).toEqual([]);
    expect(mergeGalleries([[], []])).toEqual([]);
  });
});

describe("visibleProjects", () => {
  const raws = [
    { id: "a", slug: "a", title: "A", hidden: true, collectionIds: ["c1"] },
    { id: "b", slug: "b", title: "B", collectionIds: ["c1"] },
    { id: "c", slug: "c", title: "C", hidden: false, collectionIds: ["c2"] },
  ];

  it("drops projects the owner hid (absent hidden is visible)", () => {
    const result = visibleProjects(raws, undefined, imgSrc, videoSrc);
    expect(result.map((p) => p.slug)).toEqual(["b", "c"]);
  });

  it("keeps the collection membership and can filter by collection", () => {
    const result = visibleProjects(raws, "c2", imgSrc, videoSrc);
    expect(result.map((p) => p.slug)).toEqual(["c"]);
    expect(result[0].collectionIds).toEqual(["c2"]);
  });
});
