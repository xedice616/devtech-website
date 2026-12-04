# DevTech Website — Frontend

Next.js (App Router) · TypeScript · Tailwind CSS · next-intl

> **Status:** Phase 0 skeleton only. The application is scaffolded in **Phase 4**.

## Planned layout

```
frontend/
├── messages/            az.json, en.json — UI translations (next-intl)
├── public/
│   ├── brand/           official DevTech logo files (provided by the team — never recreated)
│   └── images/          tracks/ people/ projects/ stories/ partners/
└── src/
    ├── app/             [locale]/{layout,page,not-found}.tsx, sitemap.ts, robots.ts, globals.css
    ├── proxy.ts         locale detection / redirect (Next.js 16 "proxy", formerly middleware)
    ├── i18n/            routing.ts, request.ts, navigation.ts
    ├── config/          sections.ts — single source of section ids, order, nav keys
    ├── components/
    │   ├── ui/          design-system primitives
    │   ├── layout/      header, desktop/mobile nav, language switcher, footer, skip link
    │   ├── cards/       reusable cards shared across sections
    │   └── sections/    the ten landing-page sections
    ├── lib/
    │   ├── api/         typed API client + types generated from OpenAPI
    │   ├── validation/  zod schemas (contact form)
    │   └── hooks/       e.g. useActiveSection
    └── styles/          tokens.css — Tailwind v4 theme tokens
```

See [`../docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) for details and pinned versions.

## Environment

Copy `.env.example` to `.env.local`. Variables are documented in that file.
