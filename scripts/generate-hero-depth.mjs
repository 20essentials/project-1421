// Build-time helper: precompute an image's depth map for <img-auto-parallax src-depth>
// and upload it to the Wix Media Manager. Run from the repo root:
//   node scripts/generate-hero-depth.mjs [source-avif-url] [upload-name]
// With no arguments it rebuilds the landing hero's map. Prints the permanent wixstatic
// URL to put in the component's src-depth.
//
// Pass the BARE /media/<id>~mv2.avif URL (no /v1/fit segment) so the depth map comes from
// the original, at the same aspect ratio as the rendered photo. Wix Media stores PNG bytes
// unchanged; the page must use the bare /media/<id> URL (no /v1/fit) so depth values are
// not re-encoded.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { makeCtx } from "../.agents/skills/wix-headless-kit/templates/blog/seed/seed-blog.mjs";
import { uploadImage } from "../.agents/skills/wix-headless-kit/templates/shared/seed/images.mjs";

const HERO_URL =
  "https://static.wixstatic.com/media/600582_c1e2eda5f5464a928856f4e4d7ca2825~mv2.avif";
const args = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const SOURCE_URL = args[0] ?? HERO_URL;
const UPLOAD_NAME = args[1] ?? "landing-hero-depth.png";
const KEEP = process.argv.includes("--keep");

const dir = mkdtempSync(join(tmpdir(), "depth-map-"));
const srcPng = join(dir, "source.png");
const depthPng = join(dir, "source.depth.png");

try {
  console.log(`Downloading ${SOURCE_URL}…`);
  const res = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(120_000) });
  if (!res.ok) throw new Error(`source download ${res.status}`);
  const avif = Buffer.from(await res.arrayBuffer());
  console.log(`  ${avif.length} bytes (${res.headers.get("content-type")})`);

  const source = await sharp(avif).png().toFile(srcPng);
  console.log(`Source PNG: ${source.width}x${source.height} (${statSync(srcPng).size} bytes)`);

  console.log("Precomputing depth (depth-anything @ 518, full-size map)…");
  const cli = join(
    dirname(createRequire(import.meta.url).resolve("img-auto-parallax-build/package.json")),
    "dist",
    "cli.mjs",
  );
  execFileSync(
    process.execPath,
    [
      cli,
      "precompute",
      srcPng,
      "--model",
      "depth-anything",
      "--resolution",
      "518",
      "--map-size",
      "full",
      "--force",
    ],
    { stdio: "inherit" },
  );

  const depth = await sharp(depthPng).metadata();
  const srcRatio = source.width / source.height;
  const depthRatio = depth.width / depth.height;
  if (Math.abs(srcRatio - depthRatio) / srcRatio > 0.005) {
    throw new Error(
      `depth aspect ${depth.width}x${depth.height} does not match photo ${source.width}x${source.height}`,
    );
  }
  console.log(
    `Depth map: ${depth.width}x${depth.height} (${statSync(depthPng).size} bytes), aspect OK`,
  );

  const ctx = makeCtx();
  const uploaded = await uploadImage(ctx, depthPng, UPLOAD_NAME);
  console.log(`Uploaded: ${uploaded.id}`);

  const fileUrl = `https://www.wixapis.com/site-media/v1/files/get-file-by-id?fileId=${encodeURIComponent(uploaded.id)}`;
  let status = "UNKNOWN";
  for (let i = 0; i < 20; i++) {
    const res = await fetch(fileUrl, {
      headers: { Authorization: `Bearer ${ctx.token}`, "wix-site-id": ctx.siteId },
      signal: AbortSignal.timeout(30_000),
    });
    const json = await res.json().catch(() => ({}));
    status = json?.file?.operationStatus ?? status;
    if (status === "READY") break;
    if (status === "FAILED")
      throw new Error(`media processing FAILED: ${JSON.stringify(json).slice(0, 300)}`);
    await new Promise((r) => setTimeout(r, 1000));
  }
  if (status !== "READY") throw new Error(`media still ${status} after 20s`);

  console.log(`src-depth="${uploaded.url}"`);
} finally {
  if (!KEEP) rmSync(dir, { recursive: true, force: true });
  else console.log(`Kept temp files in ${dir}`);
}
