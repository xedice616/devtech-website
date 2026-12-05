# DevTech Website — Frontend

Next.js 16 (App Router) · TypeScript 5.9 · Tailwind CSS 4 · next-intl 4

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
| `src/messages.test.ts` | `az.json` / `en.json` identical keys and ICU placeholders, no empty strings, nav labels for all sections, enum labels for every backend code |
| `src/config/sections.test.ts` | Approved section order and anchors, 7 header links, 8 footer links |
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
    │   ├── styleguide/  interactive demos for the style guide
    │   ├── cards/       (sections phase)
    │   └── sections/    (sections phase)
    ├── lib/             cn.ts, design-tokens.ts (token parser + WCAG contrast); api/, validation/, hooks/ (later)
    ├── styles/          tokens.css — the design tokens
    └── test/            Vitest setup, renderIntl, axe helper
```

## Environment

Copy `.env.example` to `.env.local`. `API_INTERNAL_URL` is not used yet (the API client arrives with the sections).
