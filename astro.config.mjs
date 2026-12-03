import tailwindcss from "@tailwindcss/vite";
// @ts-check
import { defineConfig, envField, fontProviders } from 'astro/config';
import wix from "@wix/astro";
import wixPages from "@wix/astro-pages";

import react from "@astrojs/react";
import wixHostingAdapter from "@wix/astro-wix-hosting-adapter";

// Per-release asset version: the SSR HTML appends ?v=<BUILD_ID> to every /_astro/
// URL so each release gets fresh cache keys — the Wix CDN has cached corrupt
// compressed variants of same-hash assets across releases, and browsers keep them
// under cache-control: immutable, which left visitors with an unstyled page until
// they manually cleared the cache.
const BUILD_ID = new Date()
  .toISOString()
  .replace(/[-:TZ.]/g, "")
  .slice(0, 14);

// <img-auto-parallax> can run depth inference on device, and Vite then emits its
// ONNX Runtime assets (~48 MB of .onnx models and ort-wasm). Every hero here ships
// a precomputed src-depth, so the runtime never requests them. Drop them from the
// build output; if a hero without src-depth is ever added, revisit this plugin.
const dropUnusedDepthModelAssets = () => ({
  name: "drop-unused-depth-model-assets",
  apply: "build",
  generateBundle(_, bundle) {
    for (const fileName of Object.keys(bundle)) {
      if (fileName.endsWith(".onnx") || /\/ort-wasm-[^/]*\.wasm$/.test(fileName)) {
        delete bundle[fileName];
      }
    }
  },
});

const fontsource = (name, cssVariable, weights, fallback) => ({
  provider: fontProviders.fontsource(),
  name,
  cssVariable,
  weights,
  styles: ['normal'],
  subsets: ['latin'],
  fallbacks: [fallback],
});

const fonts = [
  fontsource('Inter', '--font-inter', ['100 900'], 'sans-serif'),
  fontsource('Cormorant Garamond', '--font-cormorant-garamond', ['300 700'], 'serif'),
];

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss(), dropUnusedDepthModelAssets()],
    define: { "import.meta.env.BUILD_ID": JSON.stringify(BUILD_ID) },
  },
  integrations: [wix({ essentials: true }), wixPages(), react()],
  security: { checkOrigin: false },
  adapter: wixHostingAdapter(),

  image: {
    domains: ["static.wixstatic.com"],
  },

  fonts,

  output: "server",

  env: {
    schema: {
      PUBLIC_SITE_URL: envField.string({
        context: "client",
        access: "public",
        optional: true,
      }),
    },
  },
});