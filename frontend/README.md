# DevTech Website — Frontend

Next.js 16 (App Router) · TypeScript 5.9 · Tailwind CSS 4 · next-intl 4 · three.js (hero only, lazy-loaded)

> **Status:** design system complete — tokens, UI primitives, header / mobile menu / language switcher / footer,
> AZ/EN routing and a live style guide. The landing page is a **skeleton** (the ten anchored sections show only
> their names); section content and the typed API client come in the sections phase.
> Design documentation: [`../docs/DESIGN-SYSTEM.md`](../docs/DESIGN-SYSTEM.md).

## Run

Requires Node.js ≥ 20.9 (developed on Node 24).

```bash
npm install
npm run dev            # http://localhost:3000 → redirects to /az or /en
```

| URL | Page |
|---|---|
| `/az`, `/en` | Landing page (skeleton) |
| `/az/styleguide`, `/en/styleguide` | Component preview / style guide (noindex, not linked) |

`npm run build` downloads the Fraunces and Onest fonts from Google Fonts **at build time** (they are then served
from this site), so the build needs network access. The build does **not** need the backend.

## Quality checks

```bash
npm run lint           # ESLint 9 + eslint-config-next (core-web-vitals, typescript)
npm run typecheck      # tsc --noEmit (strict, noUncheckedIndexedAccess)
npm test               # Vitest + Testing Library + axe-core
npm run build          # production build
```

| Test file | Covers |
|---|---|
| `src/styles/tokens.test.ts` | Palette and semantic roles exist; **WCAG AA contrast** of every role pair on light and dark surfaces |
| `src/lib/api/api.test.ts` | Content client (query params, 1 h cache; missing URL, HTTP error, network error or non-list body → `ok:false`, never throws); contact client outcome per status (202/400/429/other) |
| `src/lib/validation/contact.test.ts` | Contact rules and limits (counted in code points, like the backend and DB), normalisation (trim, CR/LF in subject), server error code parsing |
| `src/config/security-headers.test.ts` | Production CSP (no `unsafe-eval`, no remote origins, `frame-ancestors 'none'`), dev-only relaxations, full header set |
| `src/components/sections/__tests__/ContactForm.test.tsx` | Client validation before any request, request body (normalised, `locale`, honeypot), loading state, success + focus, server `400` codes on fields, `429`, `5xx`/network → failure banner with input kept, axe |
| `src/lib/format.test.ts` | Dates in both languages without day shift, date parts, "upcoming" |
| `src/messages.test.ts` | `az.json` / `en.json` identical keys and ICU placeholders, no empty strings, nav labels for all sections, enum labels for every backend code |
| `src/config/sections.test.ts` | Approved section order and anchors, 7 header links, 8 footer links |
| `src/lib/seo.test.ts` | `SITE_URL` parsing (http(s) origin only; rejects malformed/non-web); per-locale metadata, Open Graph/Twitter, canonical + hreflang, sitemap, robots and `Organization`/`WebSite` JSON-LD with and without `SITE_URL`; `<` escaped so JSON-LD can't close the script tag |
| `src/components/ui/__tests__/*` | Button (loading/busy), Alert roles, Avatar initials (AZ letters), Section landmarks, fields (label/hint/error wiring), Accordion, Tabs (keyboard), Dialog (open/close/Esc/focus return) — each with an axe check |
| `src/components/layout/__tests__/layout.test.tsx` | Language switcher (path + `#section` carry-over), header links, mobile menu (10 links, closes on choice, focus return), footer (no external links) — with axe checks |

## Layout

```
frontend/
├── messages/            az.json, en.json — all UI text (typed keys)
├── public/brand/        official DevTech logo (unmodified)
└── src/
    ├── app/             [locale]/{layout,page,not-found}, [locale]/styleguide, fonts.ts, globals.css
    ├── proxy.ts         `/` → /az or /en (Accept-Language, fallback az)
    ├── i18n/            routing.ts, request.ts, navigation.ts
    ├── config/          sections.ts — section ids, order, nav placement
    ├── components/
    │   ├── ui/          design-system primitives (see docs/DESIGN-SYSTEM.md §5)
    │   ├── layout/      PageShell, Header, MobileMenu, LanguageSwitcher, Footer, SkipLink, Logo, ActiveSection
    │   ├── hero/        Hero (#home), HeroStage, scene/ (WebGL light field) — see docs/DESIGN-SYSTEM.md §8
    │   ├── mascot/      Firefly (SVG character), MascotGuide (global guide), mascot-logic
    │   ├── stickers/    Sticker + StickerNote (hand-drawn sticker language)
    │   ├── styleguide/  interactive demos for the style guide
    │   └── sections/    the nine content sections (About … Contact), their client parts and shared.tsx
    ├── lib/             cn.ts, accent-text.ts, design-tokens.ts, format.ts (UTC dates), images.ts
    │   ├── api/         types.ts, content.server.ts (server-only GETs), contact.ts (POST /api/v1/contact)
    │   └── validation/  contact.ts — contact form rules mirroring docs/ARCHITECTURE.md §11
    ├── styles/          tokens.css; motion.css; mascot.css; stickers.css; sections.css
    └── test/            Vitest setup, renderIntl, axe helper
```

## Security headers and health

`next.config.ts` sends the headers from `src/config/security-headers.ts` on every route: CSP (self-hosted scripts,
styles, fonts and images only; `'unsafe-inline'` scripts are still needed by Next.js hydration — a nonce-based CSP
is the upgrade path), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and COOP.
HSTS is set by Caddy in production (`docs/DEPLOYMENT.md` §3). `GET /healthz` returns `ok` (no cache) for the
container health check and is excluded from locale routing in `proxy.ts`.

## SEO & metadata

All absolute URLs derive from a single config value, `SITE_URL` (`src/config/site.ts`, `src/lib/seo.ts`) — **no
domain is hard-coded**. Set it to the public origin (e.g. `https://devtech.az`); in production Compose feeds it from
`DEVTECH_SITE_URL`. It is read at request time, so metadata reflects the running host.

- **Per page/locale:** `[locale]/layout.tsx` sets the localized `title` (template `%s · DevTech`), `description`,
  Open Graph and Twitter card; `[locale]/page.tsx` adds the canonical URL and `hreflang` alternates (`az`, `en`,
  with AZ as `x-default`) and renders `Organization` + `WebSite` JSON-LD (name, URL, logo, language only — no invented
  contact data). Icons: `app/icon.jpeg`, `app/apple-icon.jpeg` (the unmodified logo).
- **`app/sitemap.ts` / `app/robots.ts`** (request-time): the sitemap lists `/az` and `/en` with absolute hreflang
  alternates; robots allows the site but disallows `/api/` and points at the sitemap.
- **Without a valid `SITE_URL`** the site still serves, but emits no `metadataBase`, canonical, OG/Twitter image or
  JSON-LD; `sitemap.xml` is empty and `robots.txt` returns `Disallow: /`, so a preview/unconfigured deployment is
  never indexed under the wrong host. The `/{locale}/styleguide` page is always `noindex, nofollow`.

## Environment

Copy `.env.example` to `.env.local`. `API_INTERNAL_URL` is the backend base URL as seen from the Next.js server:

- **Content:** `page.tsx` renders on request and fetches the six content endpoints server-side (4 s timeout,
  cached ~1 hour). If the backend is unreachable, the page still renders and each data section shows a
  "temporarily unavailable" state. The build never calls the backend.
- **Contact form:** the browser posts to `/api/v1/contact` on the same origin; `next.config.ts` rewrites `/api/*` to
  `API_INTERNAL_URL`. Rewrites are fixed at **build** time, so set `API_INTERNAL_URL` when running `next build`
  (without it there is no rewrite and the form reports a failure). Only a `202` counts as sent.
- **`SITE_URL`** (optional, request-time): the public canonical origin for SEO metadata, the sitemap, robots and
  JSON-LD (see **SEO & metadata**). Unset in local dev is fine — the pages render, just without absolute URLs, and
  `robots.txt` returns `Disallow: /`.
