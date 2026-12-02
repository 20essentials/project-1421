# Wix platform issues — observed on this site

Log of Wix platform behaviors that broke the site, with evidence, the fix
applied, and what to watch for if they come back. Each entry is grounded in
reproduction against the live edge / browser — not theory. Keep entries
append-only: update the status when behavior changes, never delete history.

Site: `https://stefano-lunardi-d960960gm-0f09.wix-site-host.com`
(siteId `b24dc2d0-f24b-4d97-b733-550f7c321876`).

---

## 1. Multilingual edge redirects bare asset requests → duplicated React → broken hydration

**Status:** fixed 2026-11-23 (`fix(i18n): keep the asset graph on one locale base per release`).

**Symptom.** On any page of a secondary locale (es/en/de), React islands died
during hydration with:

- `TypeError: Cannot read properties of null (reading 'useRef')` (×2)
- `Uncaught Error: Minified React error #423` (×2)

Islands (Wix Forms contact form, newsletter form) rendered but without
interactivity. Intermittent: some page loads were clean.

**Root cause chain (all steps reproduced):**

1. The `wixLanguage` cookie (set by Wix Multilingual on the first visit to any
   locale page) changes how the edge serves bare asset URLs:
   `GET /_astro/app.js` + cookie → **302** to `/es/_astro/app.js`; without the
   cookie → 200. Verified by curl with/without the cookie.
2. The edge CDN **caches some of those 302s**, while other requests for the
   same URL reach the SSR worker, whose middleware proxies them and answers
   **200 at the bare URL**. Browser network log showed the mix for one page
   load with one cookie state.
3. Astro resolves a module's relative imports against the module's own final
   URL. With some chunks living at `/_astro/…` and others at `/es/_astro/…`,
   the page's module graph spanned **two bases → React existed twice** → the
   second copy has no hooks dispatcher → `useRef` of null.

**Why cookies were involved:** the cookie flips the edge into redirect mode for
bare asset URLs. Clearing cookies "fixed" it for the user because Chrome
clears the (poisoned) HTTP cache along with the cookies — and without the
cookie the bare URLs stopped redirecting.

**Fix.** The SSR middleware (`src/middleware.ts` + `localeAssetRewriter` in
`src/app/static-assets.ts`) rewrites every `/_astro/…` URL in HTML responses to
the page's locale base (`/es/_astro/…`) for es/en/de pages — those URLs never
redirect (verified against the edge). Primary-locale (`it`) pages keep bare
URLs: the edge canonicalizes `/it/…` back to `/…`, so prefixing `it` would
redirect every asset again.

**Residual risk / what to watch:**

- Secondary-locale pages must show script/asset URLs prefixed with their locale
  in `view-source` (`/es/_astro/...`). If they ever show bare `/_astro/` again,
  the rewriter was bypassed (or Wix changed its injection behavior) and the
  hydration breakage will return.
- A visitor on an `it` page with a **stale `es` cookie** still gets bare asset
  redirects (all consistent, single base — safe) unless the edge mixes proxied
  and redirected answers again. Intermittent hydration errors on `it` pages →
  suspect this first.

## 2. CDN caches corrupt/stale compressed variants of same-hash assets → unstyled page

**Status:** mitigated 2026-11-23 (same commit: per-release `?v=` cache bust).

**Symptom.** A visitor saw the home page completely unstyled ("el home está
roto"); deleting browser cookies+cache fixed it. Browser console:
`Failed to load resource: net::ERR_CONTENT_DECODING_FAILED` against
`/es/_astro/index.CAOXZTkl.css` (transfer 3345 B, decoded 0 B).

**Root cause.** The edge's compressed variant caches (gzip/brotli) held entries
from earlier releases / poisoned redirect responses under the same hashed
filename: curl showed the gzip variant decoding to 2095 B (an old, partial CSS)
while the raw variant served the correct 9157 B. Browsers request brotli first
and store the response under `cache-control: public,max-age=3600,immutable`
(injected by the Wix hosting adapter into `_headers` for `/_astro/*`), so a
poisoned entry survives in the visitor's disk cache indefinitely.

**Fix.** The rewriter appends `?v=<BUILD_ID>` (build timestamp, defined in
`astro.config.mjs`) to every rewritten asset URL. Each release produces fresh
cache keys, so a poisoned browser cache entry is abandoned on the next deploy.

**Residual risk / what to watch:**

- Unstyled pages with `ERR_CONTENT_DECODING_FAILED` on `/_astro/*` resources →
  a stale variant cache again. Check whether the failing URL carries the
  current `?v=`; if the HTML still emits the old version, the release didn't
  rebuild (`wix release` does NOT rebuild — always run `npm run build` first).
- Per-release re-download of all assets: expected cost of the cache bust.

## 3. Wix platform script noise in the console (not ours, harmless today)

**Status:** open / noise. Do not "fix" in our code; ignore or filter in e2e.

- `AppId 196175ca-0c1e-41ec-9f9a-ceafda45b2bd does not expose function
  correctly, error code: Client 404` — a script Wix injects on every page
  (webmcp/embedded-scripts layer; also loads from
  `*.wix-host.com/_wix_*-embedded-scripts/`). Present on every page, every
  load, including clean loads. Already filtered in the Playwright e2e config
  (see commits `test(e2e): stop filtering the webmcp appid console error`,
  `fix(dev): hide wix context globals from the mcp embed script`).
- `[ConsentPolicy] setConsentPolicy is not available` — Wix consent bootstrap
  warning in the browser. **Fixed 2026-11-23:** the headless site never injects
  the viewer consent manager (`globals.$ns["wix-window"].consentPolicy` /
  `window.consentPolicyManager` are both absent), so the SDK wrapper always
  warned and no-oped. `src/shared/consent.ts` now resolves the same targets the
  SDK does and skips the call when none exists — the local-storage policy was
  and remains the effective gate (`applyConsentPolicy` is best-effort). Unit
  tests cover all three branches (manager present / viewer globals only /
  neither).
- Manifest icon warning for `static.wixstatic.com/...61952383…png` — **fixed
  2026-11-23.** The docs previously recorded the PNG as "valid, verified": that
  is no longer true. The media item at that URL was re-uploaded/corrupted
  (Last-Modified 2026-11-23 13:26): its IDAT chunk declares 4746 B but the file
  is 4530 B with no IEND — a truncated upload, so Chrome's manifest icon decode
  failed ("Download error or resource isn't a valid image"; confirmed with
  `createImageBitmap` in the page: "source image could not be decoded").
  `public/site.webmanifest` now points at a freshly rendered 192×192 PNG
  (rasterized from `public/favicon.svg` via Chromium canvas, two-step Media
  Manager upload, `READY`): `600582_0246be52d6fe4016bddd36f014a0979a~mv2.png`.
  The corrupt media item `600582_61952383…` is no longer referenced anywhere
  (see `docs/images-sitemap.txt`); it can be deleted from the dashboard.
  Related discovery while verifying: the Wix edge hijacks `/favicon.svg` on the
  live site and serves the dashboard favicon's **ICO bytes** there (our
  `public/favicon.svg` is real SVG and works in dev/preview builds) — when
  testing SVG favicon behavior, verify against the actual served bytes.
  **Final fix 2026-11-26:** no head or manifest link points at `/favicon.svg`
   anymore; they use the Wix-hosted SVG URL. The dashboard ICO was also invisible
   and is no longer linked; 16x16/32x32 use simplified PNGs from the same
   black/white design because the original SVG has 0 near-white pixels at 16x16.
   **Superseded 2026-11-29 by §11:** the simplified small-size S was not the
   owner's artwork; see §11.

**Residual risk / what to watch:** if the AppId error ever becomes an
"expose function" error naming one of OUR app IDs, an embedded-script or
app-extension of ours is failing — then it's ours and goes to the Wix app
skills for diagnosis.

## 4. `getCategoryBySlug` / `getTagBySlug` return 404 for slugs the query endpoint returns

**Status:** fixed 2026-11-23 (`fix(blog): resolve category and tag slugs via
the query endpoint`).

**Symptom.** Every blog category and tag page 404'd on the live site
(`/es/blog/category/consigli`, `/es/blog/tag/wedding-film`), while the slugs
came straight from the blog feed links.

**Root cause.** `GET /blog/v3/categories/slugs/{slug}` answered
404 "No entity was found" for every slug — with and without the `language`
query parameter, across it/en/es/de — while `POST /blog/v3/categories/query`
with a `slug` filter returned the categories fine. The by-slug endpoints are
unreliable on this site (categories exist only under `language: "en"` in the
blog app; the site's primary language is `it`).

**Fix.** `src/features/blog/taxonomy.ts` resolves categories and tags through
`queryCategories().eq("slug", slug)` / `queryTags().eq("slug", slug)`.

**Residual risk / what to watch:** new 404s on blog category/tag pages → check
whether the query-filter path still resolves, and whether Wix fixed (or broke)
the by-slug endpoints.

## 5. Wix viewer injects one locale-level title for every page of a secondary locale

**Status:** mitigated 2026-11-23 (`fix(head): emit per-page titles for static
pages`).

**Symptom.** Every page under `/es` carried `<title>Es | Stefano Lunardi`
(same for `/en`, `/de`), injected by the viewer as `wix-seo-tag` after our SSR
head, and the title did not update across the viewer's client-side (soft)
navigations. Primary-locale pages got no `<title>` from the viewer at all.

**Root cause.** Our layout emitted `<title>` only in dev (`emitFallbackHead =
DEV || headFallback`), delegating to Wix's server-side head injection — but the
injection only knows per-locale defaults ("Es" = locale page name), never our
per-page content. The viewer reuses that tag on soft navigation.

**Fix.** Static pages emit their own `<title>` + description from the page data
(shipped-templates model); blog item pages keep `<SEO.Tags>`. Verified live:
browsers use our first `<title>`, and soft navigation now updates the title
per page.

**Residual risk / what to watch:**

- `view-source` still shows a **second** `<title wix-seo-tag="true">Es | …`
  after ours. Browsers and Google use the first; the duplicate is invalid HTML
  and could confuse other consumers. If it ever matters, options: ask Wix to
  suppress the default when the page provides its own title, or move page SEO
  into the dashboard's per-page settings.
- SEO titles/descriptions for search are OUR emitted tags — keep them
  meaningful per page (they come from each page's content/CMS).

## 6. `wixLanguage` cookie forces the visitor's locale on every navigation

**Status:** closed 2026-11-23. Two changes:

1. **`autoSwitch: false`** via the Locale Settings API
   (`PATCH /locale-settings/v2/settings`, revision 5 → 6). Before: the edge
   redirected `/`, `/it/…` (and bare assets) by the visitor's
   `Accept-Language`/cookie, so bots fell back to `/en` and stale cookies
   hijacked navigation. After: `/`, `/es`, `/en`, `/de` all answer 200 with
   their own locale regardless of cookies; `/it/…` canonically 301s to the
   bare path (serves Italian). Note the docs' own caution agrees: auto-switch
   harms SEO (duplicate content, indexing limits).

2. **The language menu writes the cookie before navigating**
   (`fix(i18n): write the locale cookie when switching languages`). Even with
   autoSwitch off, the `wixLanguage` cookie still decides the language of
   bare paths (the primary locale's canonical home): `/` + cookie `de` served
   the German site, so choosing Italiano from `/de` bounced back to German.
   The header menu (desktop + mobile) now carries `data-locale-switch={l}`
   and a delegated capture-phase click listener sets
   `wixLanguage=<locale>; path=/; max-age=1y` before the navigation, so the
   request arrives in the chosen language. Locale-prefixed pages ignore the
   cookie, so this is safe for es/en/de too. Verified in a real browser:
   `/de` with cookie `de` → click Italiano → lands on the Italian site.

**Original symptom (for the record).** A visitor whose browser language was
Italian got redirected to `/es` on every visit, because a `wixLanguage=es`
cookie from an earlier visit won over `Accept-Language`; bots (no
Accept-Language) fell back to `/en`.

**Residual risk / what to watch:**

- If Wix re-enables autoSwitch (dashboard toggle "open the site in the
  visitor's language"), the hijack returns — re-check
  `GET /locale-settings/v2/settings` → `autoSwitch`.
- The menu's cookie write relies on `wixLanguage` being non-HttpOnly (it is
  today). If Wix ever makes it HttpOnly, the write fails silently and the
  primary-locale switch breaks again — symptom: switching to Italian from a
  secondary-locale page lands on the previous language.
- Bare assets under a foreign `wixLanguage` cookie no longer redirect since
  autoSwitch is off (bare asset + cookie = 200), but keep an eye on the
  hydration/caching entries (§1, §2) if the edge behavior changes.
- Bots hitting `/` now always get Italian. The sitemap gap is fixed — see §5.

## Historical note

`wix release` publishes the existing `dist/` and does **not** rebuild. Three
consecutive "✔ Uploaded successfully" releases shipped a stale build before we
noticed (fixed 2026-11-23: `npm run release` now runs `npm run build && wix
release`, so a bare `wix release` is still dangerous — use the npm script).

---

## 5. Wix hosting owns the SEO root files (`/robots.txt`, `/llms.txt`, `/sitemap.xml`) — Astro routes there are unreachable

**Status:** fixed 2026-11-23 (workaround shipped; Wix has no supported override
for `/sitemap.xml` on managed headless).

**Symptom.** Astro endpoints at `src/pages/llms.txt.ts` and
`src/pages/sitemap.xml.ts` deployed fine but were never served: `curl` against
the live site returned Wix's auto-generated files, not ours — while other new
routes in the same build (e.g. the `lang-trigger` aria-label fix) were live.

**Evidence.**

- After a verified-fresh release (`aria-label="Lingua: IT"` present on live
  pages), `/llms.txt` still served Wix's generic MCP page and `/sitemap.xml`
  Wix's `generatedBy="WIX"` sitemap index. The endpoints only answer at
  unreserved paths.
- Wix's `blog-posts-sitemap.xml` listed every post as the literal route
  pattern (`/blog/[...slug]`, 4 entries) instead of real slugs, and item pages
  of custom dynamic routes (`/portfolio/[slug]`, `/projects/[slug]`,
  `/blog/category/[slug]`, `/blog/tag/[slug]`) appeared nowhere. Wix's
  generator only knows the site's page registry; Astro rest params stay opaque
  to it.

**Fix.**

- **Sitemap** → `src/pages/sitemap-full.xml.ts` serves the full urlset with
  real URLs (static pages + blog posts/categories/tags + portfolio
  collections/projects, each fetcher failing open) at the unreserved path
  `/sitemap-full.xml`. robots.txt gained a `Sitemap: …/sitemap-full.xml` line
  via the TXT-file-server API (`PUT /promote-seo-robots-server/v2/robots`,
  Wix's own sections and sitemap lines preserved).
- **llms.txt** → Wix owns the route, and the **Llms Txt API** is the supported
  override: the curated summary (pages, portfolio, blog, FAQ, contacts —
  generated by `src/pages/llms.txt.ts`) is PUT to
  `https://www.wixapis.com/promote-seo-robots-server/v2/llms`
  (`manuallyEdited: true`), keeping Wix's generated MCP section appended. The
  Astro file stays as the canonical generator to re-run that sync from.
- **robots.txt** stays dashboard/API-managed (SEO Tools > Robots.txt Editor,
  or the same API).

**Residual risk / what to watch:**

- The llms.txt Wix serves is a **snapshot**: new posts/projects/FAQ edits do
  not appear until the sync is re-run (regenerate `src/pages/llms.txt.ts`'s
  output and PUT it again). The sitemap-full endpoint, by contrast, is live
  SSR and always current.
- If Wix ever starts reserving more paths at the edge (it already owns
  `/robots.txt`, `/llms.txt`, `/sitemap.xml`, `*-sitemap.xml`), move the
  sitemap route again and update the robots.txt line.
- The curated llms.txt content and Wix's MCP section are two sources in one
  file; a Wix-side dashboard edit of llms.txt (SEO Tools) would diverge from
  the generator — re-PUT after any manual dashboard edit.

## 7. Wix API 429 under parallel Playwright load → sporadic 500s on unrelated routes

**Status:** open / test-environment noise. Not a site regression; do not "fix"
application code for it.

**Symptom.** A full `npm run test:e2e` run (Playwright `workers: 4`) returned
HTTP 500 for many `tests/e2e/routes.spec.ts` routes at once (`/`, `/examples`,
`/location`, `/il-mio-metodo`, `/faq`, `/blog`, …), while other specs in the
same run passed. The same routes passed when the affected specs were re-run
alone.

**Evidence.** The dev server log (`npm run dev:fg`) at the time of the failures
showed Wix responding **429 Too Many Requests** from two independent calls:

- `listSiteScripts2` (site scripts, via
  `src/middleware.ts` → `@wix/astro` html-embeds runtime) — the middleware aborts
  the render, so Astro answers 500.
- `queryItems` (CMS Wix Data, via
  `src/features/site-content/site-content.ts:44`) on the pages whose frontmatter
  fetches page content.

**Workaround.** Re-run the affected spec(s) in isolation (or reduce Playwright
workers) before treating these 500s as a code regression. Keep the normal suite
as-is: the 429 is a rate limit on the account/site APIs, not deterministic app
behavior.

**Residual risk / what to watch:** a cluster of unrelated route 500s in a full
suite, with 429 in the dev log, means the account is throttled. Individual route
500s with a different error are still real bugs and need normal debugging.

**Observed again 2026-11-27.** A full run with `--workers=2` also hit the 429
throttle (home CMS `queryItems` and `listSiteScripts2`) and, while Vite was
re-optimizing deps, transient missing-file errors such as
`node_modules/.vite/deps_ssr/@wix_portfolio.js?v=…` (route 500 on `/portfolio`).
The same pages returned 200 and the targeted console/localization specs passed
once the suite was not hammering the APIs. Reduce to one worker or re-run the
affected specs in isolation before treating this as a code regression.

**Observed again 2026-11-27 18:41.** The default four-worker suite produced 24
failures across unrelated specs (`/portfolio` 500, FAQ accordion state, form
hydration, stats counters); `dev.log` showed the same 429 from `queryItems` and
`listSiteScripts2`. The focused FAQ test had passed in isolation immediately
before, so this was throttle noise, not a regression.

## 8. Dev startup unhandled rejection in @wix/astro after a lockfile change

**Status:** open / startup noise. Not an application regression unless requests
actually fail.

**Symptom.** Restarting `npm run dev:fg` after `npm uninstall` changed
`package-lock.json`, the log printed:

- `[UnhandledRejection] Astro detected an unhandled rejection`
- `AssertionError [ERR_ASSERTION]: null == true` at
  `node_modules/@wix/astro/build/integration/index.mjs:4320:6`
  (`ok(customDevServer)` inside the `astro:server:setup` middleware).

**Evidence.** In the same log the adapter still reached
`astro v7.3.3 ready in 92508 ms`, `curl http://localhost:4321/it/` returned
`200`, and the targeted Playwright suite passed with an empty browser console.
The assertion happened during dependency re-optimization, before readiness.

**Workaround.** Wait for the `ready in …` banner and a 200 response before
treating the rejection as a failure; re-run once if the server never becomes
ready. Do not change application code for the rejection alone.

**Residual risk / what to watch:** if `astro:server:start` never resolves or the
first request fails with the same assertion, restart the dev server after the
optimizer finishes; if it persists with a warm lockfile, investigate the Wix
adapter version rather than site code.

## 9. Dashboard SEO tag writes are not reflected on the canonical root HTML immediately

**Status:** open / Wix serving behavior. Work around during verification; no app
change.

**Symptom.** On 2026-11-29, after writing `twitter:site`, `twitter:creator` and
`og:image:type` to `STATIC_PAGE/${siteId}_HOME` with `publish: true`
(`tagCount=11`), `curl https://stefano-lunardi-d960960gm-0f09.wix-site-host.com/`
still returned HTML with none of the three tags. A fetch with a unique query
string (e.g. `?ogcheck=...`) returned all three as
`<meta wix-seo-tag="true" ...>` elements.

**Evidence.**

- Canonical root: `151716` bytes, six `twitter:*`/`og:image:*` metas, no
  `twitter:site`, `twitter:creator` or `og:image:type`.
- Cache-busting query: `151413`/`151718` bytes, nine matching metas, all three
  new tags present with the exact values written.
- Both responses reported `x-cache: MISS`, `age: 0`, `vary: Accept-Encoding`, so
  normal cache headers did not explain the split.
- OpenGraph.to's fetch of the bare canonical URL did see the new tags, so the
  write was correct; the divergence is in how Wix serves the root path.

**Workaround.** Verify dashboard SEO changes first with a unique query string,
then confirm the canonical URL through the OpenGraph.to API (5-minute cache).
Do not re-PATCH unchanged tags or move dashboard-owned tags into Astro to work
around a transient serving delay.

**Residual risk / what to watch:** a checker fetching the bare canonical URL may
report stale tags for a short window. If it persists past the cache window,
re-GET the SEO item and check the published vs draft tag sets before touching
code.

## 10. Lighthouse root-file audits can fail transiently against the local Wix-proxied SEO files

**Status:** open / verification noise. Re-audit before changing dashboard-owned
files; no app change needed for the robots.txt / llms.txt failures themselves.

**Symptom.** A local Lighthouse snapshot reported `robots-txt` and `llms-txt`
as failed with `Fetch of robots.txt failed` / `Fetch of llms.txt failed`, taking
SEO to 83 and Agentic Browsing to 33. `ard-schema` also failed because
`/.well-known/ard.json` did not exist.

**Evidence.** With the same dev server warm, `curl http://localhost:4321/robots.txt`
and `/llms.txt` both returned 200 `text/plain` (the Wix-owned content proxied by
the dev server), and a fresh Lighthouse snapshot scored both audits 1 with SEO
100 and Agentic Browsing 100. The live edge also served both files with 200.

**Fix.** `public/.well-known/ard.json` now publishes a schema-valid empty ARD
manifest (`{"entries": []}`); Lighthouse serves it as `application/json` and
marks `ard-schema` passed instead of not-applicable. The site has no agentic
resource to list, so an empty manifest is the honest value.

**Residual risk / what to watch:** `/robots.txt` and `/llms.txt` remain
dashboard/API-owned (see §5); do not add local files to override them. Verify
`/.well-known/ard.json` against the live site only after a release — before this
change it was 404, and Wix may still reserve `.well-known` paths at the edge.

## 11. A legibility workaround changed the owner's favicon into a different, smaller "S"

**Status:** fixed 2026-11-29 in code (not yet released at the time of writing).

**Symptom.** The owner reported the browser tab showed "una s chica que yo nunca
pedí" and asked that `public/favicon.ico` be respected.

**Evidence.** The 16x16/32x32 PNGs linked from `src/app/layout.astro` and
`src/pages/404.astro` (`600582_2ae8b80b…`, `600582_8da5d525…`) were a new,
bold white S drawn in the 2026-11-26 legibility fix (§3), not the owner's file.
Rasterizing both at 32x32 confirmed they differ from `public/favicon.ico`, whose
ICO entries are the same thin S on a dark rounded square as the linked Wix SVG
(`600582_b6112890…`). The live site still serves a separate, effectively
transparent 16x16 ICO from the Wix dashboard at `/favicon.ico` — that route is
Wix-owned, so it is not linked.

**Fix.** Extracted the 16x16 and 32x32 PNG entries directly from
`public/favicon.ico`, uploaded them to Media Manager (two-step
`generate-upload-url` + PUT, both `READY`), and pointed every `<link rel=icon>`
at those byte-identical Wix-hosted URLs. SVG and manifest icons already used
the same original design; no head link points at `/favicon.ico` or
`/favicon.svg`. The e2e favicon spec now rejects the simplified URLs.

**Residual risk / what to watch:** the original thin S has very few bright
pixels at 16x16, so it is subtle in the tab — this is the owner's chosen design,
not the legibility variant. If Wix changes its dashboard favicon, the head
links still win; re-check with `curl … | grep 'rel="icon"'` after a release.

## 12. Accented dashboard SEO text is corrupted in link previews

**Status:** fixed 2026-11-29 for the homepage by rewriting the copy
accent-free (dashboard SEO write, no app change).

**Symptom.** The owner reported that WhatsApp shows letters like `è` in the
site title/description as a `?`-style replacement character, while apostrophes
such as `d'oro` render fine.

**Evidence.** `GET .../item-seo-tags/STATIC_PAGE/${siteId}_HOME` returned both the
`description` and `og:description` as `Matrimoni come opere d'arte, non come
catene di montaggio. Destination wedding tra Italia e Austria: ogni scatto
\uFFFD un quadro d'arte.` — the `è` had already become U+FFFD in Wix's own SEO
item, not in Astro's emitted head. The local fallback in `src/app/layout.astro`
was already accent-free.

**Fix.** One `PATCH .../STATIC_PAGE/${siteId}_HOME` with the complete Get tag set
and `publish: true` replaced those two descriptions with `… ogni scatto
racconta una storia da ricordare.` and aligned `og:title` with the SEO title.
Verified in the rendered head and through OpenGraph.to: title, description and
all social tags now contain zero accented Latin characters or U+FFFD.

**Residual risk / what to watch:** other dashboard-managed static pages still
have accented SEO copy (`portfolio`, `faq`, `chi-sono`, `il-mio-metodo`, legal
pages). Rewrite those too if they are shared in chat previews; do not assume
Wix will preserve accented characters in dashboard SEO fields.

## 13. CI release build fails on missing `WIX_CLIENT_ID` when `wix env pull` cannot authenticate

**Status:** open (2026-12-02) — the release job never reaches `wix release`.

**Symptom.** The GitHub Actions `release` job fails at `npm run build` with
`[@wix/astro] Missing environment variable WIX_CLIENT_ID` /
`WIX_CLIENT_ID not found in loaded environment variables`, thrown from the
`@wix/astro` `astro:config:setup` hook
(`node_modules/@wix/astro/build/integration/index.mjs`). Since
`ci(release): fail when wix env pull fails` (2026-12-01) it fails earlier, at
`Pull Wix env vars`, with HTTP 403 `PERMISSION_DENIED`:
`Permission 'VELO.APP_PROJECT_READ' denied for app with id
8f9365b2-3cfc-480d-a2a7-305f65915cdc` (request to
`manage.wix.com/_api/wix-code-app-environments/v2/app-projects/.../app-environment-variables/environment/prod`).
Local `wix env pull` succeeds because the CLI is logged in as a user with that
permission; the CI key (`WIX_API_KEY` secret) does not have it. CI turned red
after `@wix/cli` was pinned from `^1.1.92` to `1.1.254` (`chore: pin
dependencies to installed versions`, 2026-11-29); the last green run was
2026-11-29. The `TimeoutNaNWarning` in the same step and the Node 20 / npm
deprecation warnings are unrelated noise.

**Evidence.** The `Pull Wix env vars` step (`npx @wix/cli env pull`) runs just
before the build. On 2026-12-01 it briefly had `continue-on-error: true`
(`ci(release): allow wix env pull permission failure`), so the 403 passed
silently and the `@wix/astro` integration then aborted the build because no
`WIX_CLIENT_ID` was present. `ci(release): fail when wix env pull fails` removed
that tolerance, so the 403 now fails the job before the build. The `verify`
job never hits this: it hardcodes
`WIX_CLIENT_ID: ci-placeholder`, which is enough because `check`/`test` do not
reach Wix. Locally the value lives in the ignored `.env.local`, written by
`wix env pull`; it is a public OAuth client UUID, not a secret.

**Fix.** Not applied yet. Either authenticate `wix env pull` with an API key
that carries `VELO.APP_PROJECT_READ` (configured in the Wix API Keys Manager,
https://manage.wix.com/account/api-keys, on the key stored in `WIX_API_KEY`), or hand the
release build the values directly as GitHub repo variables/secrets
(`WIX_CLIENT_ID`, `WIX_CLIENT_INSTANCE_ID`, `WIX_CLIENT_PUBLIC_KEY`) so the
build does not depend on the pull.

**Residual risk / what to watch.** `WIX_CLIENT_ID` is a public OAuth client id
(UUID); the instance id and public key are also non-secret, so repo *variables*
are appropriate. Never commit `.env.local`. If the pull starts succeeding,
remove any hardcoded copies to keep one source of truth.

## 14. Portfolio dashboard project links collapse to the portfolio index in a headless site

**Status:** worked around 2026-12-01 (`feat(portfolio): list visible projects on /portfolio`).

**Symptom.** In Dashboard → Portfolio, the link shown for every project opens
`https://www.stefanolunardi.it/portfolio` — the index — instead of that project,
so each project looks like a broken link. The same page also shows
"Non ci sono ancora progetti in evidenza" even though four projects exist.

**Root cause.** The Wix Portfolio app derives a project's page URL from the site's
Portfolio page. Here the headless Astro site registers `/portfolio` (index) and
`/projects/[slug]` (project detail), but the route table served in
`/_wix/pages.json` carries **no `appDefId`/`pageIdentifier` for the Portfolio
app** (Blog, by contrast, registers `wix.blog.sub_pages.post`). With no
Portfolio subpage declared, the dashboard has only the `/portfolio` page URL to
link to, so every project resolves to the index. The "featured projects" panel
is likewise a Wix-editor element that a headless frontend does not have.

**Evidence.** `GET /portfolio/<slug>` and `GET /projects/<slug>` both answer 200;
the nested patterns the app may build — `/portfolio/<collection>/<project>` and
`/project-page/<slug>` — answer 404. `/_wix/pages.json` lists
`/portfolio`, `/portfolio/[slug]` and `/projects/[slug]` with no Portfolio
`appDefId`, while the blog routes carry theirs.

**Fix.** `/portfolio` now lists visible **projects** (`project.hidden` is the
visibility lever) and each card links to `/projects/<slug>`, which the dashboard
can at least reach from the index. The earlier workaround of hiding a
*collection* is no longer the correct control: to hide a work, hide its project.

**Residual risk / what to watch.** The dashboard's own per-project link still
opens the index, because the Portfolio app exposes no headless subpage
registration; there is no way from this app to make Wix deep-link to a specific
project. If Wix later adds a Portfolio `pageIdentifier` for headless routes,
register `/projects/[slug]` and re-check that the dashboard links point at it.
A project whose collection is hidden still renders at `/projects/<slug>`
(visibility is per project now), while its collection page 404s.

## 15. Portfolio images stored via API are broken in the dashboard unless `filename` and `focalPoint` are set

**Status:** fixed on the site's content 2026-12-02 (PATCHed all four projects).

**Symptom.** Projects and items created through the Portfolio REST API display
fine on the headless frontend and every `static.wixstatic.com` URL answers 200,
but the Wix dashboard's Portfolio editor shows broken cover/item images. Its
image requests go to `https://static.wixstatic.com/media/undefined` (403).

**Root cause.** The dashboard does not rebuild the image from `imageInfo.id` /
`imageInfo.url` the way our frontend does. It reads `imageInfo.filename` and
`image.focalPoint`; when the API-created `Image` omits them, the dashboard's
media URL resolves to `/media/undefined`. `type: "UNDEFINED"` is not the cause:
a project created by hand in the dashboard also stores `UNDEFINED`. The field
`imageInfo.url` is not the lever either — the server recomputes it from `id` and
width/height and ignores a supplied `wix:image://` URI, keeping only `filename`.

**Evidence.** A hand-created dashboard project stored
`coverImage.imageInfo.id`, `.url`, `.height`, `.width`, `.filename` and
`focalPoint: {x:0.5, y:0.5}` with `type: UNDEFINED`. A test project created via
the API with the same `id`/url but no `filename`/`focalPoint` stayed broken in
the dashboard; after PATCHing both fields onto its cover and two items, the user
confirmed the images render. AVIF vs imported JPEG renditions made no
difference — both were broken with the fields missing and both rendered once
the fields were present.

**Fix.** For each project, PATCH the project and each item via
`PATCH /portfolio/v1/projects/{id}` and `PATCH /portfolio/v1/items/{id}`,
sending the full existing object with `imageInfo.filename` set to
`imageInfo.id` and `focalPoint: {x:0.5, y:0.5}` on `coverImage` / `image`.
Applied to all four projects (26+42+44+35 = 147 items), verified by GET;
deleted the diagnostic test projects afterwards. No frontend code or release
was involved — this is content stored in Wix.

**Residual risk / what to watch.** Any future project/item created via the
Portfolio REST API must include `filename` (= media id) and `focalPoint` or it
will look fine on the site but broken in the dashboard. Single-item PATCH was
used because the bulk-update portfolio endpoints' gateway URL is inconsistent
between the docs' "Method API Endpoint" and its curl example; verify the real
`publicUrl` before switching to a bulk call.
