# DevTech Website — Architecture

> Status: **approved** (2026-12-04). This document is the reference for all implementation phases.
> Changes to the architecture require explicit approval and must be recorded here.

## 1. Executive summary

A bilingual (AZ/EN), single-page website for the DevTech community: one landing page at `/az` and `/en`
with anchor navigation to ten sections. A Next.js (App Router) frontend renders server-side with caching
and reads content from a Spring Boot monolith backed by PostgreSQL. All content is version-controlled
through Flyway migrations using **per-entity translation tables**. The only write path is the contact form:
saved first, emailed afterwards with retries, so a message is never lost. There is no admin panel,
authentication, CMS, or user accounts.

## 2. Confirmed product decisions

| Area | Decision |
|---|---|
| Languages | Azerbaijani + English. **AZ is the default and the fallback locale.** |
| Structure | Single-page website, anchor navigation, no per-section routes |
| Section order | Home/Hero → About → Find Your Path → Team → Mentors & Speakers → Projects → Stories → Partners → FAQ → Contact |
| Find Your Path | Static technology learning tracks — no quiz, scoring, accounts, or progress tracking |
| Stories | One table, two categories: `ACTIVITY` (community activities) and `MEMBER_STORY` (member success stories) |
| Logo | The existing official DevTech logo — never recreated or redesigned (see §15) |
| Content management | Developer-managed via Flyway SQL migrations; no admin UI |
| Images | Static frontend assets (`frontend/public/images`) or external CDN URLs; the DB stores paths/URLs only |

## 3. Pinned versions

Verified for compatibility on 2026-12-04.

### Runtime & infrastructure

| Component | Version | Notes |
|---|---|---|
| Java | **25** (LTS) | Supported by Spring Boot 4.2 |
| Node.js | **24** (LTS) | Next.js 16.5 requires `>=20.9.0` |
| PostgreSQL image | **`postgres:18.7-alpine`** | 18.x chosen over 19.x (newer major) for maturity. Data volume mounted at `/var/lib/postgresql` as required by 18+ images |
| Mailpit image | **`axllent/mailpit:v1.34.1`** | Local SMTP catcher |
| Caddy image | **`caddy:2.11.9-alpine`** | Production reverse proxy / TLS (Phase 7 Stage 3, `deploy/`) |
| Maven | **3.10.2** (via Maven Wrapper 3.3.4, `only-script`) | Latest stable 3.x (corrected in Phase 1 — Phase 0 listed 3.9.16 after checking only the 3.9 line). Maven 4.0 is still a release candidate — not used |

### Backend (Maven)

| Dependency | Version | Notes |
|---|---|---|
| Spring Boot (parent) | **4.2.0** | Manages the versions below — do **not** override them manually |
| ↳ Spring Framework | 7.1.0 | managed |
| ↳ Hibernate ORM | 7.4.15.Final | managed |
| ↳ Flyway | 12.11.0 | managed (plus `flyway-database-postgresql`) |
| ↳ PostgreSQL JDBC | 42.7.14 | managed |
| ↳ Jackson | 3.1.8 | managed (Jackson 3 in Boot 4) |
| ↳ Testcontainers | 2.0.5 | managed |
| ↳ JUnit Jupiter | 6.1.3 | managed |
| springdoc-openapi (webmvc-ui) | **3.2.1** | 3.2.1 is built against Spring Boot 4.2.0 — compatible |
| ~~Bucket4j~~ | — | Not used: the two fixed limits are implemented in-house (`ContactRateLimiter`, §11) |

### Frontend (npm)

| Package | Version | Notes |
|---|---|---|
| next | **16.5.0** | App Router; `proxy.ts` replaces `middleware.ts` |
| react / react-dom | **19.3.1** | Within Next's peer range `^19.0.0` |
| typescript | **5.9.3** | See decision below |
| tailwindcss / @tailwindcss/postcss | **4.3.5** | CSS-first configuration (`@theme`) |
| next-intl | **4.16.3** | Locale routing + UI messages |
| ~~zod~~, ~~react-hook-form~~ | — | Not used: contact validation and state are plain TypeScript/React (Phase 5 notes) |
| ~~openapi-typescript~~ | — | Not used: API types are hand-written in `src/lib/api/` |
| @types/react, @types/node | **19.3.3**, **24.19.4** | |
| clsx | **2.1.1** | Class-name joining |
| three | **0.187.0** | Hero 3D scene only — lazy-loaded chunk, skipped on devices without WebGL (Phase 4) |
| eslint / eslint-config-next | **9.39.5** / **16.5.0** | ESLint 9 flat config (ESLint 10 not yet adopted by the Next plugin set) |
| vitest / vite / @vitejs/plugin-react | **5.1.2** / **8.4.1** / **6.3.1** | Unit + component tests (jsdom **31.0.1**) |
| @testing-library/react / user-event / jest-dom | **16.3.3** / **14.6.14** / **8.0.0** | |
| axe-core | **4.14.1** | Automated accessibility checks in tests |
| Fonts | Fraunces + Onest via `next/font/google` | Chosen for full Azerbaijani glyph coverage; see `docs/DESIGN-SYSTEM.md` §3 |

**TypeScript decision.** npm's `latest` tag is TypeScript **7.0** (the native Go compiler). Its package no
longer exposes the classic compiler API (`exports["."]` resolves to `lib/version.cjs` only; the JS API is
under `./unstable/*`). Next.js type-checks during `next build` through that API, and the official
`create-next-app@16.5.0` template still pins `typescript: "^5"`. We therefore pin **5.9.3**, and revisit
once Next.js officially supports TypeScript 7.

Exact versions are written into `package.json` / `pom.xml` when those files are created (Phase 1 / Phase 4),
after a compatibility build. Any deviation from this table must be recorded here.

## 4. System architecture

```mermaid
flowchart LR
    V[Visitor browser] -->|GET /az, /en| N[Next.js server<br/>App Router, cached render]
    V -->|POST /api/v1/contact| N
    N -->|server-side fetch ?lang=| B[Spring Boot monolith]
    N -->|rewrite /api/* → backend| B
    B -->|JPA / Hibernate| P[(PostgreSQL)]
    F[Flyway migrations<br/>schema + content] -->|on startup| P
    B -->|SMTP| M[Mailpit locally /<br/>SMTP provider in prod]
    M --> T[DevTech team inbox]
```

- The browser only talks to Next.js. `/api/*` is rewritten to the backend: one origin, no CORS, backend not exposed.
- One environment variable, `API_INTERNAL_URL`, serves both server-side fetches and the rewrite target.

## 5. Frontend architecture

**Routing.** A single page route: `app/[locale]/page.tsx` → `/az`, `/en`.
`/` redirects by `Accept-Language` (fallback `az`) via next-intl in `proxy.ts`.
Section anchors are language-independent: `#home #about #paths #team #mentors #projects #stories #partners #faq #contact`.

**Language switch preserves position.** The switcher links to `/{otherLocale}` + the current hash (kept
current by the active-section tracker). SEO: `<html lang>`, `hreflang` alternates (az, en, x-default),
canonical per locale, sitemap with both URLs.

**Where text lives.**

| Text type | Source |
|---|---|
| UI strings (nav, buttons, labels, Hero/About copy, enum labels) | `messages/az.json`, `messages/en.json` via next-intl (typed keys). No inline `lang ? … : …` conditionals |
| Content (tracks, people, projects, stories, partners, FAQ) | Backend API, requested with the page locale |
| Validation messages | Message keys on the client; backend returns error **codes**, translated by the frontend |

**Data & rendering.** `page.tsx` (server component) fetches the content endpoints in parallel
(`Promise.all`) and passes data to section components. Each section is isolated: if one endpoint fails, only
that section renders a fallback. Output is cached with time-based revalidation (~1 hour).
**The build must not depend on a running backend** — pages render on first request and are then cached.

**Client components** only where needed: mobile nav, language switcher, active-section tracker, FAQ
accordion, project/story detail dialogs (`<dialog>`, no routes), contact form.

**Motion.** CSS transitions plus small `IntersectionObserver` reveals; everything becomes instant under
`prefers-reduced-motion`, including smooth scrolling.

## 6. Backend architecture

Single Spring Boot application, package-by-feature, three layers per feature (controller → service → repository).

```
az.devtech.website
├── common/
│   ├── i18n/         Lang enum (AZ, EN), ?lang= converter, TranslationResolver (fallback)
│   ├── web/          RFC 9457 ProblemDetail handler, Cache-Control
│   ├── persistence/  BaseContentEntity (id, slug, displayOrder, published, timestamps)
│   └── config/       OpenAPI, typed properties (contact, rate limit)
├── track/  person/  project/  story/  partner/  faq/
└── contact/          controller, service, mailer, retry job, rate limiter, entity
```

- DTOs are Java `record`s with a static `from(entity, translation)` mapper — no MapStruct.
- Reads: one query per list with `join fetch … where t.locale in (:lang, 'az')` (no N+1); the service
  picks the requested translation, else AZ.
- No Spring Security (no authentication). Protection comes from validation, rate limiting, minimal actuator
  exposure, Swagger disabled in production, and security headers set by Next.js.
- Content responses: `Cache-Control: public, max-age=300`. No Redis.

## 7. Bilingual database design

| Option | Verdict |
|---|---|
| `title_az` / `title_en` columns | Rejected — column explosion, language-aware queries, schema change per language |
| JSONB per field `{"az","en"}` | Rejected — completeness not enforceable, weak typing, awkward JPA mapping |
| Generic `translation(entity, field, locale, value)` table | Rejected — untyped, no FKs, fragile |
| **Per-entity `*_translation` tables** | **Chosen** — typed columns, real FKs/constraints, clean queries; a new language = new rows |

**Rules**
- Base table: language-independent fields (slug, order, published, image URLs, links, enums, dates, technology names, proper nouns).
- Translation table: all human-readable text; PK `(parent_id, locale)`, FK `ON DELETE CASCADE`, `CHECK (locale IN ('az','en'))`.
- Enum values (level, status, activity type, tier) are stored as codes and translated in the frontend message files.

**Missing translations**
1. **Build time (primary):** an integration test fails CI if any published record lacks an `az` or `en` translation.
2. **Runtime (safety net):** the API falls back to `az` and reports the served locale per item (`locale`);
   the frontend sets `lang` on that element.
3. A record without an `az` translation is excluded from responses and a warning is logged.

## 8. Tables and relationships

All content base tables share: `id bigint identity`, `slug text unique`, `display_order int`,
`is_published boolean`, `created_at`, `updated_at`.

| Base table | Language-independent columns | `*_translation` columns (+ `locale`) |
|---|---|---|
| `learning_track` | `level` (BEGINNER/INTERMEDIATE/ADVANCED), `technologies text[]`, `icon_key` | `title`, `short_description`, `description`, `skills text[]` |
| `person` | `category` (TEAM/MENTOR/SPEAKER), `full_name`, `photo_url`, `linkedin_url`, `github_url`, `website_url` | `role_title`, `organization`, `bio` |
| `project` | `status` (IN_DEVELOPMENT/ACTIVE/COMPLETED), `tech_stack text[]`, `cover_image_url`, `repo_url`, `live_url`, `year` | `title`, `summary`, `description` |
| `story` | `category` (ACTIVITY/MEMBER_STORY), `cover_image_url`, `external_url`, `occurred_on date`, `activity_type` (WORKSHOP/HACKATHON/IDEATHON/EVENT/COLLABORATION, activities), `subject_name`, `subject_photo_url` (member stories) | `title`, `summary`, `body`, `location` (activities), `subject_role` (member stories) |
| `partner` | `name`, `logo_url`, `website_url`, `tier` (STRATEGIC/PARTNER/SUPPORTER) | `description` (optional) |
| `faq_item` | — | `question`, `answer` |
| `contact_message` | not translated — see §11 | — |

Stories: check constraints enforce `activity_type` for `ACTIVITY` and `subject_name` for `MEMBER_STORY`.
Member-story subjects are not linked to `person` (most members are not team/mentors).

```mermaid
erDiagram
    learning_track ||--|{ learning_track_translation : has
    person         ||--|{ person_translation : has
    project        ||--|{ project_translation : has
    story          ||--|{ story_translation : has
    partner        ||--o{ partner_translation : has
    faq_item       ||--|{ faq_item_translation : has
    contact_message

    story { bigint id PK
            text slug
            text category "ACTIVITY | MEMBER_STORY"
            text activity_type "nullable"
            text subject_name "nullable"
            date occurred_on
            text cover_image_url }
    story_translation { bigint story_id PK,FK
                        text locale PK "az | en"
                        text title
                        text summary
                        text body
                        text location
                        text subject_role }
```

**Migration strategy.** `V<n>__*.sql` = schema only, immutable once released.
`R__content_<area>.sql` = repeatable, declarative full content per area (delete + insert in one
transaction; translations cascade). See [CONTENT-GUIDE.md](CONTENT-GUIDE.md).

## 9. REST API

See [API.md](API.md). Summary: `GET /api/v1/{tracks,people,projects,stories,partners,faqs}?lang=` and
`POST /api/v1/contact`. Plain JSON arrays, published items only, ordered by `display_order`.

## 10. Language handling

- Backend: `?lang=az|en` query parameter (explicit, cache-key friendly, Swagger-testable). Missing → `az`; unsupported → `400`.
- Frontend: `lang` comes from the `[locale]` route segment — the single source of truth.

## 11. Contact form workflow

```mermaid
sequenceDiagram
    participant V as Visitor
    participant N as Next.js
    participant B as Spring Boot
    participant D as PostgreSQL
    participant S as SMTP
    V->>N: POST /api/v1/contact {fullName,email,subject,message,locale,website(honeypot)}
    Note over V,N: production: via Caddy, which sets X-Forwarded-For to the real client IP
    N->>B: rewrite (X-Forwarded-For preserved)
    B->>B: rate limit (per IP) → 429
    B->>B: honeypot filled? → 202, silently discard
    B->>B: validate → 400 + field codes
    B->>D: INSERT status=PENDING (commit)
    B-->>V: 202 Accepted → localized success message
    B->>S: after commit, async: send notification
    alt sent
        B->>D: status=SENT, sent_at
    else SMTP error
        B->>D: status=FAILED, attempts+1, last_error
        Note over B: scheduled job retries FAILED/PENDING every 10 min, max 5 attempts
    end
```

- `contact_message`: `id, full_name, email, subject, message, locale, ip_hash (salted SHA-256), email_status (PENDING/SENT/FAILED), email_attempts, last_error, created_at, sent_at`.
- Validation: full name 2–100; email valid ≤ 254; subject 3–150 (CR/LF stripped); message 10–5000; trimmed.
  Lengths are counted in Unicode code points (`@CodePointLength` in Java, `Array.from(value).length` in the
  frontend), the same as PostgreSQL `char_length` in the `CHECK` constraints.
- Errors: RFC 9457 `ProblemDetail` with `errors: [{field, code}]`, one code per field; mirrored client-side in
  `frontend/src/lib/validation/contact.ts` (plain TypeScript — zod was not added, see Phase 5 notes).
- Email: plain text to `DEVTECH_CONTACT_RECIPIENT_EMAIL`, `Reply-To` = visitor address.
- The visitor gets an on-screen confirmation only — no email to arbitrary addresses (prevents spam relay abuse).
- Rate limit: 3 / 10 min and 10 / day per IP, in-memory sliding windows for the single V1 instance
  (`ContactRateLimiter`; written in-house instead of Bucket4j — two fixed limits do not justify a dependency).
- Without `DEVTECH_CONTACT_RECIPIENT_EMAIL` / `DEVTECH_CONTACT_FROM_EMAIL` notifications are off (startup warning);
  messages are still stored as `PENDING` and delivered by the retry job once email is configured.

## 12. Repository structure

```
devtech-website/
├── .github/  workflows/{ci,deploy}.yml  dependabot.yml
├── .editorconfig  .gitattributes  .gitignore  .env.example  docker-compose.yml  README.md
├── docs/          ARCHITECTURE.md  API.md  CONTENT-GUIDE.md  DEPLOYMENT.md
├── frontend/      messages/  public/{brand,images}/  src/{app,i18n,config,components,lib,styles}/  Dockerfile
└── backend/       src/main/java/az/devtech/website/  src/main/resources/db/migration/  src/test/  Dockerfile
```

## 13. Security & validation

- All secrets and addresses via environment variables; only `.env.example` files with placeholders are committed.
- Backend variables carry the **`DEVTECH_` prefix** (decided 2026-12-05, see §16):
  `DEVTECH_DB_URL DEVTECH_DB_USERNAME DEVTECH_DB_PASSWORD DEVTECH_MAIL_HOST DEVTECH_MAIL_PORT DEVTECH_MAIL_USERNAME
  DEVTECH_MAIL_PASSWORD DEVTECH_CONTACT_RECIPIENT_EMAIL DEVTECH_CONTACT_FROM_EMAIL DEVTECH_IP_HASH_SALT`.
  Frontend (`API_INTERNAL_URL`) and Compose (`POSTGRES_*`, `MAILPIT_*`) names are unchanged.
- Backend trusts `X-Forwarded-For` only from internal addresses (`server.forward-headers-strategy: native`) so the
  rate limiter sees real client IPs. Next.js rewrites pass the header through unchanged, so in production **Caddy**
  (no `trusted_proxies`) discards any client-supplied value and sets the real connection address. Implemented and
  verified in Phase 7 Stage 3 — `docs/DEPLOYMENT.md` §2.
- Bean Validation, request body limit 16 KB (also enforced for chunked bodies; Caddy adds a 64 KB guard on `/api/*`),
  React auto-escaping; FAQ answers / story bodies are plain text — no raw HTML.
- Headers: Next.js sets CSP, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`/`frame-ancestors 'none'`,
  `Permissions-Policy`, COOP (`frontend/src/config/security-headers.ts`); Caddy sets HSTS and nosniff on API responses.
- Production: Flyway runs as the schema owner, the app as a runtime role without DDL rights (`afterMigrate.sql`
  grants); only `/actuator/health` (+ liveness/readiness) exposed; Swagger off; no stack traces in responses;
  ECS JSON logs with request ids and no contact PII.
- Indexing is controlled by `SITE_URL`: without a valid public origin the site emits no absolute URLs and
  `robots.txt` returns `Disallow: /`, so an unconfigured or preview deployment is never indexed (§18 Stage 4,
  DEPLOYMENT §11). `/api/` is disallowed for crawlers; the styleguide is `noindex`.
- Dependabot for Maven, npm, Docker.

## 14. Roadmap

| Phase | Scope | Done when |
|---|---|---|
| **0 · Foundation** | Repo structure, root config, Compose (Postgres + Mailpit), docs, version pinning | `docker compose up` runs Postgres + Mailpit; first commit on `main` |
| **1 · Backend foundation** | Boot 4.2 app, Maven Wrapper, profiles, `V1__schema.sql`, errors, OpenAPI, health, `Lang` + `TranslationResolver` | `./mvnw verify` green; Swagger loads; schema matches §8 |
| **2 · Bilingual content API** | Six read features, placeholder content (AZ+EN) in `R__content_*.sql`, fallback, caching headers | All GET endpoints tested; missing translation fails CI |
| **3 · Contact API** | Validation, persistence, async email, retry, honeypot, rate limit, IP hashing | Message persisted + delivered to Mailpit; not lost when SMTP is down |
| **4 · Frontend foundation & design system** | Next 16 app, locale routing, tokens, UI primitives, header/nav/switcher/footer, logo, API client | Component preview approved; language switch preserves `#section` |
| **5 · Sections** | 5a Hero+About · 5b Paths · 5c Team+Mentors · 5d Projects+Stories · 5e Partners+FAQ · 5f Contact | Each batch approved on desktop + mobile, AZ + EN |
| **6 · Responsive / a11y / SEO / perf** | Breakpoint QA, reduced motion, focus/contrast, hreflang/sitemap/OG, images, AZ glyph font subsets | Lighthouse ≥ 95 (mobile, all categories); zero axe violations |
| **7 · CI/CD & production readiness** | Multi-stage non-root Dockerfiles, GitHub Actions, Dependabot, prod profile, runbook | Green CI on `main`; full stack via one `docker compose up` |

Each phase ends with a review; the next phase starts only after explicit approval.

## 15. Brand

- The official DevTech logo is provided by the team and stored unmodified in `frontend/public/brand/`.
  It must not be recreated, traced, recolored, or redesigned.
- **Current file:** `frontend/public/brand/devtech-logo.jpeg` — 1254×1254 JPEG, 70 KB, added unmodified
  (byte-identical to the file supplied by the team on 2026-12-04).
- Artwork: a "D" monogram with the "DevTech" wordmark ("Dev" in cream, "Tech" in mint green) inside a glowing
  circular ring with an orbit line and a small star, on a near-black background (background is part of the image).
- Limitations: raster only (no SVG), no transparency, dark background baked in. It works as-is on dark surfaces
  (e.g. a dark hero/footer, favicon/OG source). For placement on cream/light surfaces, an official vector or
  transparent variant is preferred; how the logo is used is decided in Phase 4 using only official files.

## 16. Risks & trade-offs

| Risk / trade-off | Mitigation |
|---|---|
| Content edits require a developer + deploy | Accepted (no CMS); clear CONTENT-GUIDE, one SQL file per area |
| Translation drift (stale, not missing) | Completeness test catches missing only; review both languages in content PRs |
| Single page = one indexable URL per language | Accepted; strong metadata, `Organization` + `FAQPage` structured data |
| Image weight on a long page | `next/image`, lazy loading below the fold, WebP/AVIF, fixed dimensions |
| ISR staleness (≤ ~1 h) | Acceptable; optional secret-protected revalidation hook in Phase 7 |
| In-memory rate limit = single instance | Fine at this scale; swap to DB-backed limiter if scaled out |
| Proxy misconfiguration breaks per-IP limits | Explicit trusted-proxy config + test |
| Generic env var names (`DB_URL`, …) collide with other projects on a developer machine — OS environment variables override `backend/.env` | Observed in Phase 1 (user-level `DB_URL` pointed at another project's database; Flyway refused to touch it because its schema was non-empty). **Resolved 2026-12-05:** backend variables renamed with the `DEVTECH_` prefix (§13) |
| Bleeding-edge tooling (e.g. TypeScript 7) | Pinned to officially supported versions (§3) |
| Email deliverability in production | Transactional SMTP provider with SPF/DKIM on the sender domain |

## 17. Open items

1. Optional: official vector (SVG) / transparent logo variant for light backgrounds — see §15.
2. Whether a person can hold multiple roles (mentor **and** speaker) or one primary `category` — decide before Phase 1 schema.
3. Domain / Java base package (`az.devtech.website` is a placeholder) and canonical site URL. The canonical URL is
   config-driven (`SITE_URL` / `DEVTECH_SITE_URL`, §13, DEPLOYMENT §11); the real production domain is still unset.
4. Production hosting and SMTP provider (Phase 7).
5. Real bilingual content vs. clearly marked placeholders in Phase 2.
6. ~~Environment variable collision on developer machines~~ — resolved with the `DEVTECH_` prefix (§13, §16).

## 18. Implementation status

| Phase | Status |
|---|---|
| 0 · Foundation | ✅ Complete (2026-12-04) |
| 1 · Backend foundation | ✅ Complete (2026-12-05) — see `backend/README.md` |
| 2A · Product strategy & UX docs | ✅ Complete (2026-12-05) — `docs/PRODUCT-STRATEGY.md` and related docs |
| 2B · Bilingual content API | ✅ Complete (2026-12-05) — six GET endpoints, placeholder content; see `docs/API.md` |
| 3 · Design system (roadmap phase 4, brought forward) | ✅ Complete (2026-12-05) — see `docs/DESIGN-SYSTEM.md`, `frontend/README.md` |
| 4 · Animated hero (part of roadmap phase 5) | ✅ Implemented (2026-12-05) — see `docs/DESIGN-SYSTEM.md` §8 |
| 5 · Complete frontend: all sections, API client, contact form UI | ✅ Complete (2026-12-05) — see notes below, `docs/DESIGN-SYSTEM.md` §8.3 |
| 6 · Backend & database integration: Contact API (roadmap phase 3) | ✅ Complete (2026-12-05) — see notes below |
| 7 · Production readiness: CI/CD, security, SEO/a11y/perf, deployment (roadmap phases 6–7) | In progress — Stage 1 (audit, Variant A approved 2026-12-05), Stage 2 (CI/CD), Stage 3 (security & infrastructure), Stage 4 (SEO, accessibility & performance) and Stage 5 (deployment **preparation**) done; Stage 6 (actual production deploy) needs separate approval; see `docs/DEPLOYMENT.md` and `frontend/README.md` |

Phase 1 notes:
- `person.category` is a single value (`TEAM` / `MENTOR` / `SPEAKER`) exactly as approved; changing it later is a `V2__` migration.
- Problem `type` URIs use URNs (`urn:devtech:problem:validation`, `urn:devtech:problem:internal-error`) because no domain is confirmed yet.
- Validation error codes follow `<field>.<reason>` with reasons `required`, `invalid`, `tooShort`, `tooLong` (others: constraint name).

Phase 2B notes:
- All content in `R__content_*.sql` is **placeholder** data (marked "Nümunə" / "Sample" / "[Placeholder]"; no real people, organizations or URLs). It must be replaced with approved real content before launch.
- Partners are listed even without a translation (description optional); every other item without an `az` or requested-language translation is excluded.
- `ContentTranslationCompletenessTest` is the CI gate for CONTENT-GUIDE rule 1 (both languages required).

Design-system phase notes (requested as "Phase 3" on 2026-12-05; it is roadmap phase 4 without the API client, done before the Contact API — the §14 roadmap table itself is unchanged):
- Next.js app scaffolded with the pinned versions (§3); locale routing `/az` `/en`, `proxy.ts` redirect, typed messages.
- Landing page is a **skeleton**: header, the ten anchored sections in the approved order (name + "content comes in the next phase"), footer. Section content and the typed API client come with the sections phase.
- Style guide at `/{locale}/styleguide` (noindex, unlinked); production visibility decided in Phase 7.
- `next build` downloads the two fonts from Google Fonts at build time (self-hosted afterwards); builds need network access.
- The logo is used only on the dark brand surface (its background is baked in); an official vector/transparent variant would allow light-surface use.

Hero phase notes (requested as "Phase 4" on 2026-12-05):
- `#home` is the "Find your light" hero (`components/hero/`): a WebGL field of firefly lights with the DevTech firefly guide as its main character. Two earlier versions, the CSS-only "Orbit" and the voxel "Assembly", were rejected in review and replaced. The firefly guide (`components/mascot/`) is global: it is mounted once in `PageShell` and follows the route and section context. Sticker language: `components/stickers/`. See DESIGN-SYSTEM §8. The other nine sections are still skeletons (now numbered; #about uses the dark surface so the hero's scroll dive lands in it).
- Hero copy (`hero.*` messages) is a **draft** pending DevTech approval (PRODUCT-STRATEGY §10 Q1). No figures row — it needs verified numbers.
- One new dependency, `three` (+ `@types/three`), justified by the WebGL scene; it is code-split and only fetched by devices that get the 3D experience. No React Three Fiber (unneeded for one draw call). Fraunces italic is now also loaded (accent phrase).

Frontend phase notes (requested as "Phase 5" on 2026-12-05):
- Routes are unchanged: the brief's "About / Community / Events / Contact pages" map onto the approved single-page
  IA (INFORMATION-ARCHITECTURE) as sections — About → `#about`; Community → `#paths`, `#team`, `#mentors`,
  `#projects`; Events → `#stories` (activities tab); Contact → `#contact`. No new routes were added.
- `page.tsx` calls `connection()` (request-time rendering) and fetches the six endpoints in parallel; each result
  is `{ok:true,data} | {ok:false}`, so one failure only affects its section. "Upcoming" is computed on the server
  from the activity date; no events or dates are invented — everything shown comes from the API.
- No event registration: an activity links to its `externalUrl` when the API provides one, otherwise to the contact
  form with a pre-filled subject.
- Contact form: client-side validation mirrors §11 without a schema library (no new dependency); errors are
  `<field>.<reason>` codes like the backend's. `POST /api/v1/contact` through the `/api/*` rewrite; only `202` is
  success, `400` maps field codes, `429` shows the rate-limit message, anything else (including today's `404`,
  because the endpoint is not built) shows the failure banner with the values kept. No success is ever faked.
- The `/api/*` rewrite is only configured when `API_INTERNAL_URL` is set at build time.
- About copy (`about.*` messages) is a **draft** pending DevTech approval, like the hero copy.
- Firefly guide: footer resting spot, bottom-right dock below 1024px (fixes the tablet overlap), form tuck, and
  click-through tips — see DESIGN-SYSTEM §8.2.

Backend & database integration notes (requested as "Phase 6" on 2026-12-05):
- `POST /api/v1/contact` implemented on the **existing** V1 `contact_message` table — no new migration was needed
  (the table, its CHECK constraints and the retry index were part of the approved V1 schema). See `backend/README.md`.
- One new dependency: `spring-boot-starter-mail` (version managed by Spring Boot) for the team notification.
- Validation errors are now collapsed to one code per field in `GlobalExceptionHandler` (an empty value used to
  yield both `required` and `tooShort`); this also applies to the existing `@Valid` path.
- Frontend: `[locale]/page.tsx` now rejects unknown locales before fetching (a `/favicon.ico` request used to fire
  seven backend calls with `lang=favicon.ico`); `ContactForm` component tests added.
- Deployment requirement for Phase 7: reverse proxy that sets the client IP in `X-Forwarded-For` (§13; done in Phase 7 Stage 3 with Caddy).
- The Spring Boot mail health indicator is disabled (`management.health.mail.enabled=false`): an SMTP outage must
  not mark the whole app DOWN, because messages are stored first and retried.
- Verified on 2026-12-05: backend `mvnw verify` 167/167 (incl. Testcontainers); frontend lint, typecheck, 134/134
  tests, build. Real round trip with `docker compose` PostgreSQL + Mailpit (backend on port 8081 because 8080 was
  taken locally): EN and AZ submissions from the browser stored with the right locale and UTF-8, status `SENT`, and
  delivered to Mailpit with correct To/From/Reply-To; through the Next.js rewrite: 400 (one code per field),
  honeypot 202 without a row, 4th message 429 with `Retry-After: 600`, 20 KB body 413.

Production readiness notes (requested as "Phase 7" on 2026-12-05):
- Stage 1 audit chose **Variant A**: one VPS, Docker Compose, Caddy in front (HTTPS + trustworthy `X-Forwarded-For`).
- Stage 2: GitHub Actions CI (backend verify, frontend lint/types/tests/build, both image builds), manual deploy
  workflow gated by the `production` environment, Dependabot, multi-stage non-root Dockerfiles. `next.config.ts`
  emits the standalone server only when `NEXT_OUTPUT=standalone` (set in the Dockerfile), so local `npm start` is
  unchanged. Details: `docs/DEPLOYMENT.md`.
- Stage 3 (security & infrastructure): `deploy/` with Caddy (HTTPS, client-IP handling, request ids, 64 KB body
  guard), production Compose (three networks, backend and PostgreSQL unreachable from outside, read-only containers,
  `cap_drop: ALL`, health-ordered start) and the PostgreSQL role init script; chunked body limit; code-point length
  validation shared by Java, frontend and DB; separate Flyway/runtime DB roles; security headers; liveness/readiness
  probes and Next.js `/healthz`; ECS JSON logs with `X-Request-Id` correlation. CI also validates the Compose file and
  Caddyfile. Verified on 2026-12-05: backend 199/199, frontend 138/138 + lint/types/build, and a full local run of the
  production stack (`docs/DEPLOYMENT.md` §12). No new dependencies.
- Stage 4 (SEO, accessibility & performance), 2026-12-06: no redesign, no new dependencies, backend unchanged.
  - **SEO.** Per-locale `title`/`description`, `metadataBase`, Open Graph + Twitter card, and a per-page canonical +
    `hreflang` (`az`, `en`, AZ as `x-default`); `Organization` + `WebSite` JSON-LD; `app/sitemap.ts`, `app/robots.ts`,
    `app/icon.jpeg` + `app/apple-icon.jpeg`. All absolute URLs derive from `SITE_URL` (config-driven, no hard-coded
    domain); unset ⇒ no absolute URLs, empty sitemap, `robots` `Disallow: /`. Helpers in `frontend/src/config/site.ts`
    and `frontend/src/lib/seo.ts` with `seo.test.ts`. The styleguide stays `noindex`. See `frontend/README.md`.
  - **Accessibility (WCAG 2.2 AA).** Heading hierarchy fixed (`StoriesExplorer` h3/h4); the mascot is a labelled
    `complementary` landmark that no longer covers the sticky header's focusable close control (2.4.11); the footer
    language switcher has a distinct accessible name; the switcher link dropped a misleading `lang` attribute (3.1.2).
    Measured: 0 axe violations across AZ/EN × desktop/mobile × motion/reduced-motion; keyboard reachable in order with
    visible focus; modals trap focus and restore it; reduced motion disables the pinned hero and all animations.
  - **Performance.** Removed forced synchronous layout from the mascot and WebGL rAF loops (cached
    `getBoundingClientRect`, invalidated on resize/scroll), and stopped idle style writes. Animations preserved.
    Lighthouse: desktop Performance 98 (AZ) / 100 (EN), mobile 77–80; A11y/Best-Practices/SEO 100 across the board.
    Mobile TBT is dominated by the framework bootstrap long task and is effectively unchanged from baseline.
- Stage 5 (deployment **preparation**), 2026-12-06: no code behaviour change, no new dependencies. Audited the whole
  deploy path (compose, Caddy, Dockerfiles, prod Spring config, DB roles/migrations, CI/CD, headers/CORS, SEO,
  `.gitignore`) — already production-grade from Stages 2–3. Fixed three verified issues: added `stop_grace_period: 30s`
  to the backend and PostgreSQL so Spring's graceful shutdown completes before SIGKILL; added env-overridable
  per-container memory limits (`DEVTECH_*_MEM_LIMIT`) so the JVM's `MaxRAMPercentage=75` is bounded by the container,
  not the host; documented `SITE_URL` in `frontend/.env.example`. Expanded `docs/DEPLOYMENT.md` (full env reference,
  server bootstrap, post-deploy verification, backup/recovery, troubleshooting §11, §14–§17). No CORS exists by design
  (single origin via the Next.js `/api/*` rewrite); no secrets or localhost URLs in the repo. **Nothing deployed.**
