# OpenGraph.to context and improvement checklist

Purpose: keep everything learned about this site's Open Graph/Twitter Card state
in one place so the OpenGraph.to score can be improved without breaking the
live Wix metadata. Last verified 2026-11-29: dashboard SEO tags added and
OpenGraph.to rechecked; the duplicate-H1 source fix is staged locally and still
needs an explicit release.

Site: `https://stefano-lunardi-d960960gm-0f09.wix-site-host.com`
(siteId `b24dc2d0-f24b-4d97-b733-550f7c321876`).

## What OpenGraph.to measures

OpenGraph.to is a link-preview checker, not a Google ranking factor. It fetches
a public URL, extracts Open Graph, Twitter Card and basic SEO tags, then returns
a 0-100 score plus issues and previews for Google, Facebook, X/Twitter,
LinkedIn, Discord, WhatsApp, Slack, and Telegram.

It explicitly checks:

- `og:title`, `og:description`, `og:image`, `og:url`, `og:type`, `og:site_name`.
- OG image dimensions, HTTPS, file size, loadability and `og:image:alt`.
- Twitter Card fields, especially `twitter:card`.
- Canonical URL, response time and HTML size.

Its own docs recommend:

- OG image `1200 x 630` px, absolute HTTPS URL.
- File size under 5 MB, ideally under 1 MB and under 500 KB for WhatsApp.
- JPG for photos, PNG for graphics with text.
- `twitter:card: summary_large_image` for a wide image.
- Set both Open Graph and Twitter tags; X falls back to OG but needs
  `twitter:card` for a rich preview.

The exact internal score weights are not published on the pages reviewed. Do
not invent them. Work from the actual `analysis.issues` returned by the API.

Public API, no auth, 10 requests/hour, 5-minute cache:

```bash
curl "https://www.opengraph.to/api/v1/og?url=https://stefano-lunardi-d960960gm-0f09.wix-site-host.com"
```

API docs: `https://www.opengraph.to/api`.

## Current live homepage result

Verified from the API on 2026-11-29 after the accent-free homepage SEO rewrite
(published from the Wix dashboard SEO settings); the duplicate-H1 fix below is
local and not yet released:

```json
{
  "url": "https://stefano-lunardi-d960960gm-0f09.wix-site-host.com",
  "title": "Stefano Lunardi | Fotografo di Matrimoni",
  "description": "Matrimoni come opere d'arte, non come catene di montaggio. Destination wedding tra Italia e Austria: ogni scatto racconta una storia da ricordare.",
  "siteName": "Stefano Lunardi",
  "type": "website",
  "locale": "it_IT",
  "image": {
    "url": "https://static.wixstatic.com/media/600582_4c52a05bbf904a389af38932582dab78~mv2.jpg/v1/fill/w_1200,h_630,al_c/600582_4c52a05bbf904a389af38932582dab78~mv2.jpg",
    "width": 1200,
    "height": 630,
    "alt": "Fotografia di matrimonio con velo",
    "type": "image/jpeg"
  },
  "twitter": {
    "card": "summary_large_image",
    "site": "@stefanolunardiphoto",
    "creator": "@stefanolunardiphoto",
    "title": "Stefano Lunardi | Fotografo di Matrimoni",
    "description": "Matrimoni come opere d'arte, non come catene di montaggio. Destination wedding tra Italia e Austria: ogni scatto racconta una storia da ricordare.",
    "image": "https://static.wixstatic.com/media/600582_4c52a05bbf904a389af38932582dab78~mv2.jpg/v1/fill/w_1200,h_630,al_c/600582_4c52a05bbf904a389af38932582dab78~mv2.jpg"
  },
  "favicon": "https://static.wixstatic.com/shapes/600582_b61128900f3b4f5da3e8d3fed66528e7.svg",
  "canonical": "https://stefano-lunardi-d960960gm-0f09.wix-site-host.com",
  "analysis": {
    "score": 89,
    "summary": "Good setup, but there are some improvements you can make.",
    "issues": [
      {
        "severity": "info",
        "category": "general",
        "slug": "multiple-h1",
        "title": "Multiple H1 tags found (2)",
        "description": "Two H1 elements were found on the page. Use one for the main heading and a lower level for dialog titles.",
        "fix": "Change the video lightbox title from H1 to H2."
      },
      {
        "severity": "warning",
        "category": "general",
        "slug": "slow-response-time",
        "title": "Slow response time (1.12s)",
        "description": "The server took 1.12 seconds to respond. Google recommends a server response time under 200ms. Aim for under 1 second to improve SEO and user experience."
      },
      {
        "severity": "info",
        "category": "general",
        "slug": "html-size-moderate",
        "title": "HTML size is moderate (148 KB)",
        "description": "The HTML document is 148 KB. While not critical, keeping HTML under 100 KB improves initial load performance."
      }
    ]
  }
}
```

The API's `suggestedTags` is generic. Do not paste it blindly: it omits useful
tags already present on the page (`og:image:width`, `og:image:height`,
`og:image:alt`, `og:locale`) and would add a placeholder `twitter:site`.

## What is already correct

- The homepage OG image is exactly `1200x630`: the URL uses Wix's
  `v1/fill/w_1200,h_630,al_c/` transform and the API parses width/height as
  `1200`/`630`.
- `og:image` is absolute HTTPS and loads from `static.wixstatic.com`.
- `og:image:alt` is `Fotografia di matrimonio con velo`.
- `canonical` and `og:url` match the live homepage URL.
- `og:title`, `twitter:title`, `og:description` and `twitter:description` match.
- `og:type=website`, `og:site_name=Stefano Lunardi`, `og:locale=it_IT`.
- `twitter:card=summary_large_image` with the same 1200x630 image.
- `image.type=image/jpeg` is now reported from the Wix `og:image:type` tag.
- `twitter.site` and `twitter.creator` are both `@stefanolunardiphoto`.
- Favicon is the Wix-hosted SVG
  `https://static.wixstatic.com/shapes/600582_b61128900f3b4f5da3e8d3fed66528e7.svg`,
  which the API sees as `favicon`.

## Landing page SEO tags

- `/landing-page` now has its own Wix dashboard Item SEO Tags
  (`STATIC_PAGE:b24dc2d0-f24b-4d97-b733-550f7c321876_landing-page`), written
  with `publish=true` on 2026-12-03.
- Title: `Stefano Lunardi | Fotografo di Matrimoni in Italia`.
- Description: `Il tuo matrimonio, raccontato con verità ed eleganza. Reportage
  discreto in Italia e in Europa, con ritratti editoriali e album fine art.`
- OG image: `https://static.wixstatic.com/media/600582_a41141296dad4861aadd4a3dd061fd43~mv2.jpg`
  (1200x630 JPEG cropped from the landing hero; Wix serves the
  `v1/fill/w_1200,h_630,al_c/` transform). Alt:
  `Fotografia di matrimonio all’aperto con gli sposi`.
- Live head verified on `https://www.stefanolunardi.it/landing-page`: title,
  description, `og:*`, `twitter:*`, canonical and the 1200x630 image URL are all
  present, with `twitter:card=summary_large_image`.

## Wix-specific state and gotchas

- Homepage SEO tags already live in the Wix dashboard. A previous dashboard
  write used `itemId=b24dc2d0-f24b-4d97-b733-550f7c321876_HOME`,
  `itemType=STATIC_PAGE`, `writeStatus=200`, `tagCount=8`, and added
  `og:image:alt` plus `og:locale`.
- Do not re-add default-locale title/description from app code. Commit
  `34af7b0 fix(seo): avoid duplicate default locale head tags` fixed duplicated
  titles caused by the Wix viewer injecting a locale-level title.
- `src/app/seo-head.ts` exports `shouldEmitSecondaryLocaleTitle()`; the layout
  uses it so secondary static pages can emit their own real `<title>` while the
  default locale keeps the dashboard title only.
- The layout fallback emits `twitter:card=summary` and OG tags without an image
  for pages that do not have dashboard SEO tags. The homepage is not in that
  fallback path; its live `twitter:card` is `summary_large_image`.
- Wix serves dashboard `/favicon.ico` bytes at `/favicon.svg` on the live edge.
  All head/manifest links therefore use Wix-hosted URLs, never local
  `/favicon.svg` or `/favicon.ico`.
- On 2026-11-29 the homepage item was written through the Wix dashboard SEO API
  with `twitter:site=@stefanolunardiphoto`,
  `twitter:creator=@stefanolunardiphoto` and `og:image:type=image/jpeg`
  (`tagCount=11`, `publish=true`). The canonical root HTML lagged behind a
  cache-busting fetch for a while; see `docs/wix-platform-issues.md` §9.
- The duplicate-H1 issue comes from the empty video lightbox title in
  `src/features/home/wedding-film-sections.astro`; it is fixed in source as
  `<h2>` but needs an explicit release before the live checker sees it.

## Performance context behind the general issues

OpenGraph.to measured `1.12s` / `148 KB` on 2026-11-29 (earlier: `1.10s` /
`128 KB`). Separate Chrome DevTools trace facts from the same site:

- Conditions: CPU throttling `1x`, network throttling `none`, CrUX unavailable.
- `NAVIGATION_0`: LCP `2860 ms`; TTFB `1482 ms`; load delay `24 ms`; load
  duration `1272 ms`; render delay `82 ms`; CLS `0.00`.
- LCP element: `IMG class='sw-still__img'`, URL uses
  `600582_b7b6237f50864490822e1dd24cd9b0e0~mv2.avif` with
  `w_960,h_536,...q_90`.
- LCP request: queued `1506 ms`, sent `1533 ms`, download complete `2777 ms`,
  total `1273 ms`, `200`, `image/avif`, `h3`, priority `High`, non-render-blocking.
- `DocumentLatency` estimated FCP/LCP savings: `1376 ms`.
- `ImageDelivery` potential savings: `1.8 MB`. Top offenders:
  `600582_645c3b2069924c4d9d22c831960610bc~mv2.avif` `753 kB`,
  `600582_952517e626b944c595faaae8305e3e3a~mv2.avif` `383.9 kB`,
  `600582_d6196421a6164916a081fe5ffd20de27~mv2.avif` `281.6 kB`,
  LCP AVIF `194.3 kB`.
- `Cache`: hashed `/_astro/*` assets observed with
  `max-age=3600`; wasted bytes included `02-autentiche.BPuK9tDV.webp`
  `167.5 kB`, `schema-form.BcFp3vEQ.js` `39.9 kB`,
  `03-autentiche.B4hmXiCh.webp` `121.4 kB`, `react-dom.CwsjTuFM.js`
  `33.2 kB`, `01-autentiche.PIc0RAQa.webp` `63.9 kB`,
  `photo-grid-zoom.CshkGorL.js` `22.8 kB`, `nav.B_fEWIVP.css` `9.9 kB`,
  `fonts/2640269fc0017342.woff2` `58.4 kB`.
- `DOMSize`: `702` elements, depth `11`; estimated savings `none`. Do not make
  DOM size the first priority.
- Network: `62` requests, including two Wix consent bundles from
  `static.parastorage.com`.

## Status of the improvement checklist

1. **DONE — `twitter:site`, `twitter:creator` and `og:image:type`.** Written
   through the Wix dashboard SEO API on 2026-11-29 with the confirmed handle
   `@stefanolunardiphoto`; OpenGraph.to now sees all three. Do not re-add them
   from Astro.
2. **OPEN — Reduce response time.** The API warning triggers above `1s`; the
   latest measurement was `1.12s`. The Chrome trace points at document latency
   as the largest measurable opportunity (`1376 ms` estimated savings). No safe
   repo-only fix has been identified: the root path is served by Wix SSR/edge.
3. **NOT ACTIONABLE WITHOUT A REDESIGN — HTML under `100 KB`.** Audit on
   2026-11-29: head is ~16.8 KB, body ~135 KB, two distinct JSON-LD blocks
   (~634 B) are both required, one `<title>`, no duplicate OG/Twitter tags.
   Reaching 100 KB would mean cutting rendered page content, not metadata.
4. **DONE in source, pending release — one H1.** The empty video lightbox title
   is now `<h2>`; the live checker will drop `multiple-h1` only after an explicit
   release.
5. **DONE once — recheck.** The API was checked after the dashboard write;
   respect the 5-minute cache and 10 requests/hour limit before checking again.

## Verification recipe

After any metadata or performance change (release only when explicitly ordered):

```bash
npm run check
npm test
curl "https://www.opengraph.to/api/v1/og?url=https://stefano-lunardi-d960960gm-0f09.wix-site-host.com"
```

If the change touches source and the user explicitly orders a deploy, run
`npm run build && npm run release` first, then the API check above.

Before declaring success, confirm all of these from the API response:

- `score` increased and `analysis.issues` no longer contains the fixed slug.
- `image.width === 1200` and `image.height === 630`.
- `image.alt` is still `Fotografia di matrimonio con velo`.
- `twitter.card === "summary_large_image"`.
- `canonical === "https://stefano-lunardi-d960960gm-0f09.wix-site-host.com"`.
- No duplicate `<title>` appeared on the default locale.

## Do not do

- Do not invent an X/Twitter handle, paste `@yourusername`, or declare fake
  image dimensions/card types.
- Do not copy OpenGraph.to's generated `suggestedTags` verbatim; it drops useful
  tags.
- Do not change the OG image away from the current 1200x630 Wix transform
  without a measured reason.
- Do not add browser-only code to Astro frontmatter; Wix SSR will crash on
  `HTMLElement`/`window`/`document`.
- Do not reference local `public/` images for OG/favicon; use Wix Media Manager
  URLs from `docs/images-sitemap.txt`.
- Do not treat OpenGraph.to score as Google search ranking; it measures social
  preview quality and page-fetch characteristics.
