# DevTech Website

Official website of the **DevTech** technology community — a bilingual (Azerbaijani / English) single-page site
presenting the community, its team, mentors, projects, activities, partners, and opportunities.

> **Project status:** the bilingual site (10 sections, placeholder content) and the contact API are complete.
> Phase 7 (production readiness) is in progress: CI/CD is in place, deployment is not done yet.
> See the [roadmap](docs/ARCHITECTURE.md#14-roadmap) and [implementation status](docs/ARCHITECTURE.md#18-implementation-status).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · next-intl |
| Backend | Java 25 · Spring Boot 4.2 · Spring Data JPA / Hibernate · Maven |
| Database | PostgreSQL 18 · Flyway migrations |
| API | REST · OpenAPI / Swagger (springdoc) |
| Local dev | Docker Compose · Mailpit (local email testing) |
| CI | GitHub Actions |

Exact pinned versions: [docs/ARCHITECTURE.md § 3](docs/ARCHITECTURE.md#3-pinned-versions).

## Repository layout

```
devtech-website/
├── frontend/            Next.js application — see frontend/README.md
├── backend/             Spring Boot application — see backend/README.md
├── docs/
│   ├── ARCHITECTURE.md  Approved architecture, pinned versions, roadmap
│   ├── API.md           REST API design
│   ├── CONTENT-GUIDE.md How to update website content
│   ├── DEPLOYMENT.md    CI/CD, images, production deployment
│   ├── DESIGN-SYSTEM.md Design tokens, components, accessibility rules
│   ├── PRODUCT-STRATEGY.md, USER-PERSONAS.md, INFORMATION-ARCHITECTURE.md,
│   └── USER-JOURNEYS.md, UX-WIREFRAMES.md   Product & UX architecture (V1)
├── .github/             CI and deploy workflows, Dependabot
├── docker-compose.yml   Local infrastructure: PostgreSQL + Mailpit
├── .env.example         Compose variables (copy to .env)
└── README.md
```

## Prerequisites

- Docker Desktop (Docker Engine + Compose v2)
- Java 25 — backend (see [backend/README.md](backend/README.md) for running and testing)
- Node.js 24 — frontend (see [frontend/README.md](frontend/README.md))

## Local infrastructure

```bash
cp .env.example .env          # then set POSTGRES_PASSWORD in .env
docker compose up -d
docker compose ps             # both services should be "healthy"
```

| Service | Address | Purpose |
|---|---|---|
| PostgreSQL | `localhost:5432` (db/user `devtech`) | Application database |
| Mailpit SMTP | `localhost:1025` | Catches all outgoing email locally |
| Mailpit UI | <http://localhost:8025> | View caught emails |

All ports are bound to `127.0.0.1` only.

Stop: `docker compose down` · Stop and delete database data: `docker compose down -v`

## Configuration & secrets

- Every credential and email address is an environment variable. Only `*.env.example` files (placeholders) are committed;
  real `.env` files are git-ignored.
- `frontend/.env.example` and `backend/.env.example` document each application's variables.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API](docs/API.md)
- [Content guide](docs/CONTENT-GUIDE.md)
- [Deployment & CI/CD](docs/DEPLOYMENT.md)
- [Design system](docs/DESIGN-SYSTEM.md) — live preview at `/az/styleguide`
- Product & UX (V1): [Strategy](docs/PRODUCT-STRATEGY.md) · [Personas](docs/USER-PERSONAS.md) ·
  [Information architecture](docs/INFORMATION-ARCHITECTURE.md) · [User journeys](docs/USER-JOURNEYS.md) ·
  [Wireframes & responsive strategy](docs/UX-WIREFRAMES.md)

## Brand

The official DevTech logo is used as provided and stored in `frontend/public/brand/`. It is never recreated or modified.
