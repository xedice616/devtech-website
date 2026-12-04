# DevTech Website — Backend

Java 25 · Spring Boot 4.2 · Spring Data JPA / Hibernate 7 · Flyway · PostgreSQL 18 · Maven (wrapper)

> **Status:** Phase 1 complete — application foundation, database schema, error handling, OpenAPI, health.
> Content endpoints arrive in Phase 2, the contact endpoint in Phase 3.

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

# 2. In backend/: create .env from the example and set DB_PASSWORD (= POSTGRES_PASSWORD in the root .env)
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

- **OS environment variables win over `backend/.env`.** If your machine defines `DB_URL`, `DB_USERNAME` or
  `DB_PASSWORD` globally (e.g. for another project), the application connects to *that* database. Check with
  `echo $DB_URL` (Git Bash) or `$env:DB_URL` (PowerShell) before starting.
- **Port 8080 already in use** (e.g. another project's container): run on another port with
  `./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=8081`.

## Profiles

| Profile | When | Datasource | Swagger / API docs | Health details |
|---|---|---|---|---|
| `local` | default when no profile is set | `DB_URL` / `DB_USERNAME` default to Compose values; `DB_PASSWORD` required; reads `backend/.env` | on | shown |
| `test` | integration tests | Testcontainers (`@ServiceConnection`) | on | hidden |
| `prod` | `SPRING_PROFILES_ACTIVE=prod` | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` all required | off | hidden |

Shared settings (`application.yml`): `ddl-auto=validate` (Flyway owns the schema), `open-in-view=false`,
UTC JDBC time zone, RFC 9457 problem details, only `/actuator/health` exposed, no stack traces in responses.

## Code layout

```
src/main/java/az/devtech/website/
├── DevtechWebsiteBackendApplication.java
└── common/
    ├── i18n/     Lang (az|en, default az), StringToLangConverter (?lang=), Translation,
    │             TranslationResolver + ResolvedTranslation (requested → az fallback → excluded)
    ├── web/      GlobalExceptionHandler (problem+json), FieldErrorItem, ValidationErrorCodes, ProblemTypes
    └── config/   OpenApiConfig
src/main/resources/
├── application.yml, application-local.yml, application-prod.yml
└── db/migration/V1__schema.sql
```

Feature packages (`track`, `person`, `project`, `story`, `partner`, `faq`, `contact`) are added in Phases 2–3.

## Database schema (V1)

13 tables: six content tables, each with a `*_translation` table (PK `(parent_id, locale)`, `ON DELETE CASCADE`,
`locale IN ('az','en')`), plus `contact_message`. Enumerations are `CHECK`-constrained text codes; slugs must be
lowercase kebab-case. Stories enforce category-specific fields (`ACTIVITY` → type + date; `MEMBER_STORY` → subject,
no activity type). See [`../docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) §7–§8.

## Error responses

All errors are `application/problem+json`. Validation errors carry `errors: [{field, code}]` with codes like
`email.invalid`, `message.tooShort`, `fullName.required`; unsupported `?lang=` → `lang.invalid`.
See [`../docs/API.md`](../docs/API.md).

## Tests (Phase 1)

| Test class | Covers |
|---|---|
| `LangTest`, `TranslationResolverTest` | Language parsing and translation fallback (unit) |
| `SchemaMigrationTest` | Flyway V1 applied; all tables; translation PKs; slug/locale/enum/story/contact constraints; cascade delete |
| `GlobalExceptionHandlerTest` | `?lang=` default/accept/reject, validation codes, malformed JSON, 404, 405, generic 500 without leaks |
| `OperationalEndpointsTest` | Health UP, only health exposed, OpenAPI + Swagger UI served |
| `ProdProfileTest` | Prod profile starts; API docs/Swagger disabled; health details hidden |
| `DevtechWebsiteBackendApplicationTests` | Context loads |

`TestOnlyController` lives in test sources only, to exercise the error handler before real endpoints exist.
