# Deployment & CI/CD

> **Status:** Phase 7 · Stage 2 — CI, Dependabot, Dockerfiles and the (not yet usable) deploy workflow exist.
> Production Compose file, Caddy configuration, server setup and secrets follow in Stages 3–5. Nothing is deployed.

## 1. Chosen architecture (Variant A, approved 2026-12-05)

One VPS running Docker Compose:

```
Internet ──443/80──► Caddy (HTTPS, sets X-Forwarded-For) ──► frontend (Next.js :3000)
                                                               │  /api/* rewrite + server-side fetches
                                                               ▼
                                                      backend (Spring Boot :8080) ──► postgres (:5432)
                                                               └──► SMTP provider (587, STARTTLS)
```

- Only Caddy publishes ports (80, 443). Frontend, backend and PostgreSQL stay on the private Compose network.
- A single backend instance, so the in-memory contact rate limiter is sufficient (see ARCHITECTURE §11).
- Firewall: 22 (SSH, key only), 80, 443.

## 2. CI — `.github/workflows/ci.yml`

Runs on every push to `main`, every pull request, manually, and as the first step of every deploy.

| Job | Steps |
|---|---|
| Backend · build & test | Java 25 (Temurin) → `./mvnw verify` (unit, MockMvc and Testcontainers PostgreSQL tests); test reports uploaded on failure |
| Frontend · lint, types, test, build | Node 24 → `npm ci` → `npm run lint` → `npm run typecheck` → `npm test` → `npm run build` |
| Docker images · build | `docker build` of `backend/` and `frontend/` (nothing pushed) |

All three jobs are required; any failing step fails the run. Recommended once the repository is pushed:
protect `main` and require these three checks before merging.

## 3. Images

| Image | Base | Notes |
|---|---|---|
| `backend/Dockerfile` | `eclipse-temurin:25-jdk-noble` → `25-jre-noble` | Tests skipped in the image (CI runs them); non-root `app` user; `SPRING_PROFILES_ACTIVE=prod`; `MaxRAMPercentage=75` |
| `frontend/Dockerfile` | `node:24-alpine` | Next.js standalone output (`NEXT_OUTPUT=standalone`); non-root `node` user; `API_INTERNAL_URL` defaults to `http://backend:8080` (build and run time) |

Local check (2026-12-05): backend image 555 MB, frontend 298 MB; both run as non-root. Started against the Compose
PostgreSQL, the backend ran with the `prod` profile and validated 7 Flyway migrations; through the frontend container
`/` → 307 `/az`, `/az` and `/en` 200, `/api/v1/faqs?lang=az` 200 (rewrite → backend → DB), invalid contact 400, and
`/_next/image` served. The backend image has no `curl`/`wget`; the container health check is added with the production
Compose file (Stage 3).

Neither image contains secrets: `.dockerignore` excludes every `.env*` file, and all configuration is provided at
runtime by the server's `.env`.

## 4. Deploy — `.github/workflows/deploy.yml`

Manual (`workflow_dispatch`) only:

1. Full CI on the selected commit.
2. Build both images and push them to GHCR as `ghcr.io/<owner>/<repo>/{backend,frontend}:<commit-sha>`.
3. Job in the GitHub Environment **`production`** (configure *required reviewers* so each deploy needs approval):
   SSH to the server with a pinned host key, log in to GHCR with the short-lived job token, `docker compose pull`
   and `up -d` with `IMAGE_TAG=<commit-sha>`, log out again.
4. Smoke test over HTTPS: `/az`, `/en` and `/api/v1/faqs?lang=az` (through Next.js to the backend and PostgreSQL).

Required in the `production` environment (none exist yet; created in Stage 5):

| Kind | Name | Purpose |
|---|---|---|
| Secret | `DEPLOY_SSH_KEY` | Private key of a dedicated deploy user on the server |
| Secret | `DEPLOY_KNOWN_HOSTS` | The server's host key line (`ssh-keyscan`, verified out of band) |
| Variable | `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH` | Server address, deploy user, directory with `compose.yml` + `.env` |
| Variable | `SITE_URL` | Public HTTPS URL used for the smoke test |

Rollback: run the server-side `docker compose up -d` with the previous `IMAGE_TAG` (procedure documented in Stage 5).

## 5. Dependency updates — `.github/dependabot.yml`

Weekly PRs for Maven, npm, Dockerfile base images and GitHub Actions; minor/patch updates grouped per ecosystem,
majors one at a time (check them against ARCHITECTURE §3 before merging).
