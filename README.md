<div align="center">

# Stefano Lunardi — Photographer

[![Foto Preview](preview/project-1421.avif)](https://headless-qyoaxfiihlq-d960960gm-1409.wix-site-host.com/)

<div align="center" style="display: flex; justify-content: center;">
  <a  href="https://github.com/20essentials/project-1420" target="_blank">&#8592;</a>
  &nbsp;&nbsp;
  <a  href="https://github.com/20essentials/project-1422" target="_blank">&#8594;</a>
</div>

**A multilingual, editorial portfolio for a wedding and fine-art photographer — built with Astro on Wix Managed Headless.**

[Live site](https://headless-qyoaxfiihlq-d960960gm-1409.wix-site-host.com/) · [Wix dashboard](https://manage.wix.com/dashboard/b24dc2d0-f24b-4d97-b733-550f7c321876) · [Documentation](DOCUMENTATION/README.md) · [Design system](DESIGN.md) · [Contributing](CONTRIBUTING.md)

</div>

---

## What this project is

This repository is the **frontend** of Stefano Lunardi's photography site. It is an Astro SSR application deployed to Wix hosting and connected to a live Wix site:

- **The code** lives here: pages, layout, motion, forms, internationalisation and design.
- **The content** lives in Wix: CMS single-item collections, Blog, Portfolio, FAQ, Forms, site properties and the Media Manager.
- **The result** is rendered on the server on every request, so a change made in the Wix dashboard appears on the site **without a redeploy**.

The visual language is deliberately quiet: monochrome UI, generous spacing, editorial typography and photography as the only colour. The full set of rules is in [DESIGN.md](DESIGN.md).

## At a glance

|                             |                                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------------------ |
| **Live site**               | <https://headless-qyoaxfiihlq-d960960gm-1409.wix-site-host.com/>                                       |
| **Repository**              | <https://github.com/20essentials/project-1421> (`main`)                                          |
| **Wix site ID**             | `b24dc2d0-f24b-4d97-b733-550f7c321876`                                                           |
| **Stack**                   | Astro 7 (SSR) · React islands · Wix Managed Headless / `@wix/sdk` · Tailwind CSS v4 · TypeScript |
| **Languages**               | Italian (default), Spanish, English, German                                                      |
| **Tooling**                 | Node 24 (`.nvmrc`), npm, Vitest, Playwright, Prettier                                            |
| **Latest tag in this repo** | `v0.1.3` (newer work is on `main`, still untagged)                                               |

## How it works

```mermaid
flowchart LR
    V[Visitor] --> E[Wix edge and CDN]
    E --> W[Astro SSR on Wix hosting]
    W --> B[Wix APIs<br/>Blog · Portfolio · FAQ · Forms<br/>CMS · Site properties]
    W --> M[Wix Media Manager<br/>AVIF images and video]
    B --> W
    W --> H[Rendered HTML + islands]
    M --> V
    H --> E
```

A few consequences of this architecture are worth knowing:

- Wix injects its own metadata, cookies and edge behaviour. Some of it has caused real incidents (locale-dependent asset redirects, poisoned CDN variants, injected titles); every one is documented with evidence in [`docs/wix-platform-issues.md`](docs/wix-platform-issues.md). Read it before debugging something that "should not happen".
- Images are never served from `public/`. They are converted to AVIF, uploaded to the Wix Media Manager and referenced through `static.wixstatic.com` URLs; the upload log is [`docs/images-sitemap.txt`](docs/images-sitemap.txt).
- Every endpoint, body and field used against Wix is confirmed in the official docs or shipped code before it is written. Agents working here must not invent Wix APIs — see [AGENTS.md](AGENTS.md).

## What is in the site

### Routes

| Area            | Routes                                                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Home            | `/` — five-scene scroll hero, about, art parallax, photo grid, awards wall, reviews, FAQ preview, wedding film, final CTA |
| Portfolio       | `/portfolio`, `/portfolio/[slug]`, `/projects/[slug]` (`/projects` redirects to `/portfolio`)                             |
| Blog ("Storie") | `/blog`, `/blog/[...slug]`, `/blog/category/[slug]`, `/blog/tag/[slug]`                                                   |
| Editorial       | `/chi-sono`, `/il-mio-metodo`, `/fine-art`, `/location`, `/awards`, `/recensioni`, `/contatti`                             |
| Legal           | `/impressum` and the pages under `/legal/` (privacy, cookie policy, terms, accessibility, …)                              |
| System          | interactive `/404`, `/sitemap-full.xml`, `/robots.txt`                                                                    |

### Features

- **Blog** — feed with filters, rich content (Ricos), authors, comments, likes, per-post SEO and consent-gated view events.
- **Portfolio** — collections and project pages read live from Wix Portfolio, with a gallery and lightbox zoom.
- **FAQ** — Wix FAQ data with search, category filters, accessible accordion and deep links.
- **Forms** — schema-driven Wix Forms: "Heart to Heart" on `/contatti` and the Newsletter in the global footer, with validation, spam gate, privacy consent and a searchable country picker.
- **Reviews** — real client testimonials in an editorial bento mosaic on the home page and on `/recensioni`.
- **Consent & analytics** — granular cookie banner, reopenable from the footer, Wix consent policy sync and `trackEvent` gated by consent.
- **Motion** — scroll-driven scenes and parallax, Lenis smooth scrolling, flip-zoom lightboxes and a responsive floating navigation pill; all motion respects `prefers-reduced-motion`.
- **Internationalisation** — `it` / `es` / `en` / `de` resolved from the request and the `wixLanguage` cookie, translated chrome, copy, CTAs and SEO tags, `hreflang` + `x-default`, and a middleware that keeps each page's asset graph on a single locale base.
- **SEO** — canonical URL, Open Graph, Twitter cards, JSON-LD (Person / FAQPage), a real sitemap covering static pages, posts, categories, tags and projects, plus a curated `llms.txt`.

### Where the content is edited

The owner manages everything from the Wix dashboard; no developer is needed for day-to-day changes:

| Content                                                                                         | Managed in                                                    |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Home, method, bio, contact, fine art, location, awards, reviews, 404, legal headers | `SINGLE_ITEM` CMS collections (one form-like record per page) |
| Posts, categories, tags, comments, writers                                                      | Wix Blog                                                      |
| Portfolios, collections, projects and their images                                              | Wix Portfolio                                                 |
| Questions and categories                                                                        | Wix FAQ                                                       |
| Newsletter and "Heart to Heart" messages                                                        | Wix Forms / form submissions                                  |
| Business details (email, phone, address, socials)                                               | Wix site properties                                           |
| Images and video                                                                                | Wix Media Manager                                             |

The complete, click-by-click guide (with direct dashboard links) is in [`DOCUMENTATION/`](DOCUMENTATION/README.md): [how to start](DOCUMENTATION/how-to-start/en.md), [what the client can do](DOCUMENTATION/client-can-do/en.md), [all features](DOCUMENTATION/all-features/en.md) and [performance](DOCUMENTATION/improve-performance/en.md). Guides are maintained in English, Italian and Spanish.

## Repository layout

```text
stefanolunardi-photographer/
├── src/
│   ├── app/          global layout, floating header, static-asset helpers
│   ├── components/   shared presentational Astro components
│   ├── features/     domain modules: blog, portfolio, faq, forms, home,
│   │                 i18n, consent, site-content, site-chrome, reviews, …
│   ├── hooks/        shared React hooks
│   ├── pages/        file-based routes and XML/text endpoints
│   ├── shared/       SDK seam, media resolution, Ricos, analytics, consent
│   ├── styles/       Tailwind v4 theme and global CSS
│   └── middleware.ts locale handling and asset rewriting
├── tests/            Vitest unit tests and Playwright E2E specs
├── seed/             JSON seed plans used to populate the Wix site
├── scripts/          migration, media, SEO and audit utilities
├── docs/             platform-issue log, image sitemap, OpenGraph notes
├── DOCUMENTATION/    user guides in en / it / es
├── .github/          CI + release workflow, PR template
├── .opencode/        agent skills, commands and MCP configuration template
└── AGENTS.md         rules every contributor/agent must follow
```

## Getting started locally

1. **Requirements:** Node 24 (`nvm use`), npm, Git and collaborator access to the Wix site. Chrome/Chromium if you use browser tooling.
2. **Install:** `npm install`.
3. **Check `wix.config.json`:** it already points at this site. Change `appId` / `siteId` only on your own branch if you deliberately target a different Wix project.
4. **Connect the CLI:** `npx wix login` then `npx wix env pull`. This writes the ignored `.env.local`; never commit or paste its values. `.env.example` is only the template.
5. **Agent setup (optional):** copy `.opencode/opencode.example.json` to `.opencode/opencode.json`, then replace the `Authorization` placeholder with your own Wix MCP token and the `wix-account-id` placeholder with your account ID. Keep `oauth: false` and the `chrome-devtools` entry exactly as in the example — the OAuth / external-file variant leaves the session with too few permissions. `opencode.json` is ignored by Git: never commit the token. Agent skills are installed locally under `.agents/skills/` as described in [AGENTS.md](AGENTS.md).
6. **Run:** `npm run dev:fg`, wait for the `ready in … ms` banner and open <http://localhost:4321>. Use `dev:fg` (not `npm run dev`): the Wix Astro fork forces agents into background mode and can leave an orphaned server on port 4321. Always kill the listening PID when you finish.
7. **Verify:** `npm run check`, `npm test` and, when the change is user-visible, `npm run test:e2e` plus a section-level screenshot in `.screenshots/`.

## Commands

| Command                                   | What it does                                                     |
| ----------------------------------------- | ---------------------------------------------------------------- |
| `npm run dev:fg`                          | Foreground dev server on `http://localhost:4321`                 |
| `npm run check`                           | `astro check` — must report **0 errors, 0 warnings and 0 hints** |
| `npm test`                                | Vitest unit tests for TypeScript logic                           |
| `npm run test:e2e`                        | Playwright browser tests (use `--workers=1` if Wix rate-limits)  |
| `npm run format` / `npm run format:check` | Prettier write / check                                           |
| `npm run build`                           | `wix build` (SSR bundle)                                         |
| `npm run release`                         | `npm run build && wix release` — never deploy a stale `dist/`    |
| `npm run preview`                         | Preview the Wix build                                            |

## Quality gates

- TypeScript logic ships with unit tests; user-visible behaviour ships with Playwright tests.
- The browser console must be clean: no errors, no warnings, no failed resources or hydration failures.
- Visual changes require a section-level screenshot in `.screenshots/` with the cookie banner dismissed and all images decoded. Keep previous screenshots: never overwrite or delete them.
- Wix-specific failures are recorded in [`docs/wix-platform-issues.md`](docs/wix-platform-issues.md) instead of being rediscovered.

## CI/CD and releases

- **CI + release** (`.github/workflows/ci.yml`) runs `npm ci`, `npm run check` and `npm test` on every push and pull request. On a **push**, if verification succeeds, the `release` job authenticates with the `WIX_API_KEY` repository secret, pulls the Wix environment, builds and calls `wix release`. Pull requests only verify.
- **Required setup:** add `WIX_API_KEY` as a **Repository secret** before pushing: [repository settings](https://github.com/20essentials/project-1421/settings) → [Secrets and variables → Actions](https://github.com/20essentials/project-1421/settings/secrets/actions) → **Repository secrets** → **New repository secret** → Name: `WIX_API_KEY`. Use a Wix API key for the account that owns the site in `wix.config.json`; without it the release job fails. Never commit the key or put it in `.env.local`.
- A release happens only when the owner explicitly orders a push with `.opencode/commands/deploy.md` or `.opencode/commands/commit-and-deploy.md`. Those commands do not test or publish locally: GitHub Actions does both.

## Milestones

| Version / date        | What landed                                                                                                                                                                                                                                                                         |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v0.1.0` — 2026-11-17 | First release through GitHub Actions; CI and release auth with `WIX_API_KEY`.                                                                                                                                                                                                       |
| `v0.1.1` — 2026-11-17 | Favicon set, floating header pill and awards/press logos verified live; `/awards` published.                                                                                                                                                                                        |
| `v0.1.2` — 2026-11-17 | Newsletter wired into the global footer and the "Heart to Heart" form verified end-to-end with a real submission.                                                                                                                                                                   |
| `v0.1.3` — 2026-11-21 | Editorial redesign: five-scene hero, bio, art parallax, video page, interactive 404, redesigned FAQ and consent panel, Lenis scrolling, AVIF media migration and the searchable country picker.                                                                                     |
| `main` (untagged)     | Full four-language support (`it/es/en/de`), all page copy and media editable from `SINGLE_ITEM` CMS collections, real sitemap / `llms.txt` / JSON-LD, Wix platform-issue log, reviews mosaic, wedding-film section, per-release asset cache busting and the current cleanup passes. |

Earlier seeds created 4 portfolio collections with 18 items, three blog posts, 21 FAQ questions and both live forms. Downloadable PDF dossiers were deliberately dropped: the brochure lives as web sections instead.

## Further reading

- [AGENTS.md](AGENTS.md) — conventions, verification rules, media policy and release discipline.
- [DESIGN.md](DESIGN.md) — tokens, typography, components, motion, accessibility and reference screenshots.
- [docs/wix-platform-issues.md](docs/wix-platform-issues.md) — Wix edge/CDN/SSR incidents with evidence and fixes.
- [CONTRIBUTING.md](CONTRIBUTING.md) and the [PR template](.github/pull_request_template.md) — how to propose a change.

## License

[MIT](LICENSE.md).
