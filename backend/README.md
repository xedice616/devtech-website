# DevTech Website — Backend

Java 25 · Spring Boot 4.2 · Spring Data JPA / Hibernate 7 · Flyway · PostgreSQL 18 · Maven (wrapper)

> **Status:** Phase 2B complete — foundation, schema, error handling, OpenAPI, health, and the six bilingual
> content endpoints (`/api/v1/tracks|people|projects|stories|partners|faqs`) serving **placeholder** content.
> The contact endpoint arrives in Phase 3.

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
| `prod` | `SPRING_PROFILES_ACTIVE=prod` | `DEVTECH_DB_URL`, `DEVTECH_DB_USERNAME`, `DEVTECH_DB_PASSWORD` all required | off | hidden |

Shared settings (`application.yml`): `ddl-auto=validate` (Flyway owns the schema), `open-in-view=false`,
UTC JDBC time zone, RFC 9457 problem details, only `/actuator/health` exposed, no stack traces in responses.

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

The `contact` feature package is added in Phase 3.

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
| `OperationalEndpointsTest` | Health UP, only health exposed, OpenAPI + Swagger UI served |
| `ProdProfileTest` | Prod profile starts; API docs/Swagger disabled; health details hidden |
| `DevtechWebsiteBackendApplicationTests` | Context loads |

`TestOnlyController` lives in test sources only, to exercise the error handler independently of real endpoints.
`ContentApiTest` and `SchemaMigrationTest` empty the content tables inside their rolled-back transactions
(`support/ContentTables`), so the seeded placeholder content never affects them.
