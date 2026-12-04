# DevTech Website — Backend

Java 25 · Spring Boot 4.2 · Spring Data JPA / Hibernate · Flyway · PostgreSQL · Maven

> **Status:** Phase 0 skeleton only. The application is scaffolded in **Phase 1**.

## Planned layout

Single Spring Boot application, organized by feature (controller → service → repository per feature).

```
backend/
├── src/main/java/az/devtech/website/      (base package — placeholder until the domain is confirmed)
│   ├── common/      i18n (Lang, TranslationResolver), web (errors), persistence, config
│   ├── track/       Find Your Path learning tracks
│   ├── person/      Team, mentors, speakers
│   ├── project/
│   ├── story/       Community activities + member stories
│   ├── partner/
│   ├── faq/
│   └── contact/     Contact form: validation, persistence, email, retry, rate limit
├── src/main/resources/
│   ├── application.yml, application-local.yml, application-prod.yml
│   └── db/migration/   V*__schema.sql (versioned), R__content_*.sql (repeatable content)
└── src/test/java/az/devtech/website/      unit + Testcontainers integration tests
```

See [`../docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md) and [`../docs/API.md`](../docs/API.md).

## Environment

Copy `.env.example` to `.env`. All credentials and addresses are environment variables — never hard-coded.
