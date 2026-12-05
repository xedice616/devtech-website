# DevTech Website — Backend

Java 25 · Spring Boot 4.2 · Spring Data JPA / Hibernate 7 · Flyway · PostgreSQL 18 · Maven (wrapper)

> **Status:** Phase 6 — foundation, schema, error handling, OpenAPI, health, the six bilingual content endpoints
> (`/api/v1/tracks|people|projects|stories|partners|faqs`, **placeholder** content) and the contact endpoint
> (`POST /api/v1/contact`: stored in PostgreSQL, team notified by email with retries).

## Requirements

- Java 25 (`java -version`)
- Docker running (PostgreSQL for local runs; Testcontainers for tests)
- No Maven install needed — use `./mvnw` (Git Bash / macOS / Linux) or `mvnw.cmd` (PowerShell / cmd)

## Run the tests

```bash
./mvnw verify
```

Tests start their own PostgreSQL 18.7 container (Testcontainers) — the Compose database is not used or modified.

## Run locally

```bash
# 1. From the repository root: start PostgreSQL + Mailpit
docker compose up -d

# 2. In backend/: create .env from the example and set DEVTECH_DB_PASSWORD (= POSTGRES_PASSWORD in the root .env)
cp .env.example .env

# 3. Start the application (profile "local" is the default)
./mvnw spring-boot:run
```

| URL | Purpose |
|---|---|
| <http://localhost:8080/actuator/health> | Health (details shown in the `local` profile) |
| <http://localhost:8080/swagger-ui.html> | Swagger UI (local/test only) |
| <http://localhost:8080/v3/api-docs> | OpenAPI spec (local/test only) |

Flyway applies `src/main/resources/db/migration` on startup.

### Local pitfalls

- **OS environment variables win over `backend/.env`.** All backend variables use the `DEVTECH_` prefix, so
  generic machine-wide variables from other projects (e.g. `DB_URL`) are ignored. Only a globally set
  `DEVTECH_*` variable would override `.env`.
- **Port 8080 already in use** (e.g. another project's container): run on another port with
  `./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=8081`.

## Profiles

| Profile | When | Datasource | Swagger / API docs | Health details |
|---|---|---|---|---|
| `local` | default when no profile is set | `DEVTECH_DB_URL` / `DEVTECH_DB_USERNAME` default to Compose values; `DEVTECH_DB_PASSWORD` required; reads `backend/.env` | on | shown |
| `test` | integration tests | Testcontainers (`@ServiceConnection`) | on | hidden |
| `prod` | `SPRING_PROFILES_ACTIVE=prod` | `DEVTECH_DB_URL`, `DEVTECH_DB_USERNAME`, `DEVTECH_DB_PASSWORD` (runtime role) and `DEVTECH_FLYWAY_USERNAME`, `DEVTECH_FLYWAY_PASSWORD` (schema owner) all required | off | hidden |

Shared settings (`application.yml`): `ddl-auto=validate` (Flyway owns the schema), `open-in-view=false`,
UTC JDBC time zone, RFC 9457 problem details, only `/actuator/health` exposed, no stack traces in responses.

**Database roles (prod).** Flyway connects as the schema owner and the application as a separate runtime role
without DDL rights. After every migration the `afterMigrate.sql` callback grants the runtime role (placeholder
`runtime_role` = `DEVTECH_DB_USERNAME`) `SELECT` on all tables, `INSERT`/`UPDATE` on `contact_message` only and
no access to `flyway_schema_history`. Locally both are the same user and the callback does nothing. See
[`../docs/DEPLOYMENT.md`](../docs/DEPLOYMENT.md) §4.

**Health probes.** `/actuator/health/liveness` (process only) and `/actuator/health/readiness`
(`readinessState` + `db`). SMTP is not part of either, so a mail outage never makes the app unhealthy.

**Logging.** The prod profile writes one ECS JSON object per line (`service.name=devtech-website-backend`).
`RequestIdFilter` puts the `X-Request-Id` (from Caddy, or a generated UUID if missing/invalid) into the MDC as
`http.request.id` and echoes it in the response. Contact data (name, email, message, IP) is never logged, and
PostgreSQL error details are not echoed (`logServerErrorDetail=false`).

## Code layout

```
src/main/java/az/devtech/website/
├── DevtechWebsiteBackendApplication.java
├── common/
│   ├── i18n/        Lang (az|en, default az), StringToLangConverter (?lang=), Translation,
│   │                TranslationResolver + ResolvedTranslation (requested → az fallback → excluded),
│   │                ContentLocalizer (applies the resolver to a list, logs excluded items)
│   ├── persistence/ BaseContentEntity, TranslationEntity + TranslationKey (parent_id, locale)
│   ├── web/         GlobalExceptionHandler (problem+json), FieldErrorItem, ValidationErrorCodes, ProblemTypes,
│   │                ContentResponses (Cache-Control: max-age=300, public), ApiDocs
│   └── config/      OpenApiConfig
└── track/ person/ project/ story/ partner/ faq/
                     each: read-only @Immutable entity + translation entity, repository (one fetch-join query),
                     service, response record, controller (GET /api/v1/<area>)
src/main/resources/
├── application.yml, application-local.yml, application-prod.yml
└── db/migration/
    ├── V1__schema.sql             schema (versioned, never edited after release)
    └── R__content_<area>.sql      content per area (repeatable; placeholder data for now — see docs/CONTENT-GUIDE.md)
```

`contact/` — `ContactRequest` (DTO: normalisation + Bean Validation), `ContactMessage` (entity on the V1
`contact_message` table) + repository, `ContactService` (honeypot → validation → store → event),
`ContactController`, `ContactRateLimiter` (in-memory, 3/10 min + 10/day per IP), `IpHasher` (salted SHA-256),
`ContactNotifier` (async send after commit + retry job every 10 min) → `ContactDelivery` → `ContactMailer`
(plain text, `Reply-To` = visitor), `ContactProperties`, `ContactConfig`.
`common/web/` also has `RequestBodyLimitFilter` (16 KB → 413, also for chunked bodies without `Content-Length`:
at most 16 KB + 1 byte is read into memory), `RequestIdFilter`, `RequestValidationException`,
`RateLimitExceededException` (→ 429 + `Retry-After`). `common/validation/` has `@CodePointLength`: length limits
counted in Unicode code points, the same as PostgreSQL `char_length` in the `CHECK` constraints (an emoji counts as
one character, not two UTF-16 units).

## Contact notifications (email)

| Variable | Purpose | Local default |
|---|---|---|
| `DEVTECH_MAIL_HOST` / `DEVTECH_MAIL_PORT` | SMTP server | `localhost` / `1025` (Mailpit from `docker compose`) |
| `DEVTECH_MAIL_USERNAME` / `DEVTECH_MAIL_PASSWORD` | SMTP credentials | empty (Mailpit needs none) |
| `DEVTECH_CONTACT_RECIPIENT_EMAIL` | Team address that receives notifications | empty → notifications **off** |
| `DEVTECH_CONTACT_FROM_EMAIL` | Sender address | empty → notifications **off** |
| `DEVTECH_IP_HASH_SALT` | Salt for the stored IP hash | empty → no IP hash stored |

With notifications off the endpoint still works: messages are stored as `PENDING` and a warning is logged at
startup; they are delivered by the retry job once email is configured. Locally, Mailpit shows every notification at
<http://localhost:8025> and nothing leaves the machine. SMTP timeouts are 10 s; a failed send is recorded
(`FAILED`, `email_attempts`, `last_error`) and retried every 10 minutes, at most 5 attempts in total.
The mail health indicator is disabled, so an SMTP outage does not turn `/actuator/health` DOWN.

**Client IP:** the rate limiter keys on the client IP from `X-Forwarded-For`
(`server.forward-headers-strategy=native`: the rightmost address not on an internal network). In production Caddy
discards any client-supplied `X-Forwarded-For` and sets the real connection address, which Next.js passes through
to the backend, so a spoofed header cannot change the key (verified with `ContactHttpIntegrationTest` and on the
local production stack — [`../docs/DEPLOYMENT.md`](../docs/DEPLOYMENT.md) §2).

## Database schema (V1)

13 tables: six content tables, each with a `*_translation` table (PK `(parent_id, locale)`, `ON DELETE CASCADE`,
`locale IN ('az','en')`), plus `contact_message`. Enumerations are `CHECK`-constrained text codes; slugs must be
lowercase kebab-case. Stories enforce category-specific fields (`ACTIVITY` → type + date; `MEMBER_STORY` → subject,
no activity type). See [`../docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) §7–§8.

## Error responses

All errors are `application/problem+json`. Validation errors carry `errors: [{field, code}]` with codes like
`email.invalid`, `message.tooShort`, `fullName.required`; unsupported `?lang=` → `lang.invalid`.
See [`../docs/API.md`](../docs/API.md).

## Tests

| Test class | Covers |
|---|---|
| `LangTest`, `TranslationResolverTest` | Language parsing and translation fallback (unit) |
| `SchemaMigrationTest` | Flyway V1 + six `R__content_*` applied; all tables; translation PKs; slug/locale/enum/story/contact constraints; cascade delete |
| `ContentApiTest` | All six endpoints: fields, `az` default, per-item fallback, exclusion, unpublished hidden, ordering, category filters, partner without translation, `Cache-Control`, `lang`/`category` 400s |
| `ContentTranslationCompletenessTest` | CI gate on shipped content: every published item has `az` + `en` (partners: none or both); every endpoint serves all items in both languages without fallback |
| `GlobalExceptionHandlerTest` | `?lang=` default/accept/reject, validation codes, malformed JSON, 404, 405, generic 500 without leaks |
| `ContactRequestTest` | Normalisation (trim, subject CR/LF), every Bean Validation rule and limit (code points: emoji edge cases), honeypot detection (unit) |
| `RequestBodyLimitFilterTest` | Declared `Content-Length` over the limit, chunked over/at the limit, body passed on intact (stream and reader), bodyless and non-API requests untouched (unit) |
| `RequestIdFilterTest` | Valid id kept, invalid/missing id replaced, MDC set and cleared (unit) |
| `ContactHttpIntegrationTest` | Real Tomcat over HTTP: chunked UTF-8 → 202, chunked 20 KB / 5 MB → 413, trusted-proxy XFF hashed, spoofed leftmost XFF ignored |
| `RuntimeDatabaseRoleIntegrationTest` | Separate Flyway/runtime roles: app reads and inserts, but cannot create, drop, delete or touch `flyway_schema_history` |
| `ContactRateLimiterTest` | 3/10 min with exact `Retry-After`, sliding window, per-client isolation, 10/day, eviction (unit, controlled clock) |
| `IpHasherTest` | Salted SHA-256, salt sensitivity, nothing stored without salt (unit) |
| `ContactServiceTest` | Stores `PENDING` + publishes event; honeypot discarded before validation; invalid → nothing stored (unit, mocks) |
| `ContactDeliveryTest` | Mail content (to/from/Reply-To/subject/body), SENT/FAILED bookkeeping, error truncation, skips, enablement (unit, mocked SMTP) |
| `ContactControllerTest` | HTTP contract (WebMvc slice): 202, codes per field (one each), 413, 415, 429 + `Retry-After`, malformed JSON, honeypot |
| `ContactApiIntegrationTest` | Real PostgreSQL: normalised `PENDING` row with IP hash, invalid/honeypot not stored, 4th request → 429, Java and DB `CHECK` agree on emoji/edge-case names |
| `ContactNotificationIntegrationTest` | Real PostgreSQL + mocked SMTP: sent after commit (`SENT`), failure recorded (`FAILED`), retry query, retry job, app stays healthy/ready after an SMTP failure |
| `OperationalEndpointsTest` | Health UP, liveness/readiness probes, only health exposed, `X-Request-Id` echoed, OpenAPI + Swagger UI served |
| `ProdProfileTest` | Prod profile starts; API docs/Swagger disabled; health details hidden; ECS JSON logs with request id and no contact PII; DB errors don't echo row values |
| `DevtechWebsiteBackendApplicationTests` | Context loads |

`TestOnlyController` lives in test sources only, to exercise the error handler independently of real endpoints.
`ContentApiTest` and `SchemaMigrationTest` empty the content tables inside their rolled-back transactions
(`support/ContentTables`), so the seeded placeholder content never affects them.
