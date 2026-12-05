# Deployment & CI/CD

> **Status:** Phase 7 · Stage 5 (deployment **preparation**). CI, Dockerfiles, the production Compose stack
> (`deploy/`) with Caddy, database roles, health checks, graceful shutdown, memory limits, structured logging, security
> headers and SEO (`SITE_URL`) exist and were verified locally (config validation + image builds; a full stack run in
> §12). The procedures below (§14–§17) describe how to stand the server up. **Nothing is deployed**; a real server,
> domain, SMTP provider and secrets are provided at deploy time (Stage 6), which needs separate explicit approval.

## 1. Architecture (Variant A, approved 2026-12-05)

One VPS running `deploy/compose.yml`:

```
                 ┌──────────────────────────── VPS (firewall: 22 key-only, 80, 443) ──────────────────────────┐
Internet ─80/443─► caddy ──edge──► frontend:3000 ──app──► backend:8080 ──db (internal)──► postgres:5432        │
                 │ HTTPS, HSTS      Next.js: pages,          Spring Boot:            no internet route          │
                 │ X-Forwarded-For  /api/* rewrite,          REST, Flyway,                                      │
                 │ X-Request-Id     CSP headers              rate limit ──app──► SMTP provider (587, STARTTLS)  │
                 └────────────────────────────────────────────────────────────────────────────────────────────┘
```

| Network | Members | Purpose |
|---|---|---|
| `edge` | caddy, frontend | Caddy can reach only the frontend |
| `app` | frontend, backend | `/api/*` rewrite and server-side content fetches; outbound SMTP for the backend |
| `db` (`internal: true`) | backend, postgres | Only the backend reaches PostgreSQL; no route to the internet |

- Only Caddy publishes ports (80, 443 TCP, 443 UDP for HTTP/3). The backend and PostgreSQL publish none and are not
  on Caddy's network, so they are unreachable from the internet and from Caddy (verified: `backend:8080` does not even
  resolve inside the Caddy container). `/actuator/*` is therefore never public.
- AZ/EN routes are served by Next.js unchanged (`/` → 307 `/az` or `/en` by `Accept-Language`).
- A single backend instance, so the in-memory contact rate limiter is correct (see §7 for scaling out).

## 2. Caddy — `deploy/Caddyfile`

- `DEVTECH_SITE_DOMAIN` (one or several comma-separated host names): automatic Let's Encrypt certificate, renewal,
  HTTP → HTTPS redirect, HTTP/2 and HTTP/3. Certificates live in the `caddy-data` volume — keep it across deploys.
- **Client IP:** no `trusted_proxies` are configured, so Caddy discards any `X-Forwarded-For/-Proto/-Host` a client
  sends and sets them from the real connection. `X-Real-IP` and `Forwarded` are removed. Next.js forwards the header
  unchanged on the rewrite; the backend (`server.forward-headers-strategy: native`, Tomcat RemoteIpValve) trusts it
  only from private-network peers and takes the right-most untrusted entry. Result: the rate limiter and the stored IP
  hash use the real visitor address and cannot be spoofed. If a CDN is ever put in front, its ranges must be added as
  `trusted_proxies` first.
- **Request id:** `X-Request-Id` is overwritten with a fresh UUID per request; it appears in Caddy's JSON access log,
  is forwarded to the backend (MDC `http.request.id`) and returned to the client.
- **Headers:** `Strict-Transport-Security: max-age=31536000` (no `includeSubDomains`/`preload` until every subdomain is
  HTTPS-only), `X-Content-Type-Options: nosniff` for API responses too; `Server` and `Via` removed.
- **Body size:** 64 KB guard on `/api/*` (also chunked). The exact 16 KB limit with a problem+json 413 is the backend's.
- Container health: a non-published `http://:2020/healthz` endpoint.

## 3. Security headers (Next.js — `frontend/src/config/security-headers.ts`)

| Header | Value |
|---|---|
| `Content-Security-Policy` | `default-src 'self'`; `script-src 'self' 'unsafe-inline'`; `style-src 'self' 'unsafe-inline'`; `img-src 'self' data: blob:`; `font-src 'self'`; `connect-src 'self'`; `worker-src 'self' blob:`; `manifest-src 'self'`; `media-src 'self'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `X-Frame-Options` | `DENY` |
| `Permissions-Policy` | camera, microphone, geolocation, payment, usb, browsing-topics disabled |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Strict-Transport-Security` | set by Caddy (§2) |

The site loads nothing from other origins (fonts are self-hosted by `next/font`, images are local). `'unsafe-inline'`
for scripts is required by the inline bootstrap scripts of the App Router unless every page uses per-request nonces;
the site renders no user-supplied HTML, so the residual risk is low. **Upgrade path:** nonce-based CSP via
`src/proxy.ts` (forces dynamic rendering of every page, including the style guide).

Verified with the production image in a real browser: no CSP violations while loading `/az`, scrolling the whole
page, the WebGL hero, fonts (Onest, Fraunces), images, and submitting the contact form.

## 4. Database roles

| Role | Created by | Rights | Used by |
|---|---|---|---|
| `POSTGRES_USER` (`devtech_admin`) | postgres image | superuser | init script, administration, backups — never the application |
| `DEVTECH_FLYWAY_USERNAME` (`devtech_owner`) | `deploy/postgres/init/10-roles.sh` | owner of the database and `public` schema | Flyway (`spring.flyway.user`, prod profile) |
| `DEVTECH_DB_USERNAME` (`devtech_app`) | `10-roles.sh` | `CONNECT`; `SELECT` on content; `INSERT, UPDATE` on `contact_message`; no DDL, no `DELETE`/`TRUNCATE`, no access to `flyway_schema_history` | the application datasource |

- Table privileges are applied by the Flyway callback `backend/src/main/resources/db/migration/afterMigrate.sql`
  after every migrate (idempotent; new tables are readable by default; a migration needing more must grant it there).
- `10-roles.sh` runs only when the data volume is created. Passwords are passed as psql variables (quoted by psql).
- `PUBLIC` may not connect to the database or create objects in `public`.
- The connection stays inside the `db` network (no TLS needed there). With a managed database later, use
  `sslmode=verify-full` in `DEVTECH_DB_URL`.
- PostgreSQL error details are kept out of exception messages (`logServerErrorDetail=false`), so a constraint
  violation never logs row values.

Verified: integration test `RuntimeDatabaseRoleIntegrationTest` (whole app as the runtime role) and in the local
production stack (tables owned by `devtech_owner`; `devtech_app` gets "permission denied" for `CREATE TABLE` and
`DELETE`).

## 5. Health checks

| Service | Check | Meaning |
|---|---|---|
| postgres | `pg_isready` | accepts connections |
| backend | `GET /actuator/health/readiness` (bash `/dev/tcp`, the JRE image has no curl) | app ready **and database reachable**; SMTP is never part of health |
| backend | `GET /actuator/health/liveness` | process alive (available for monitoring) |
| frontend | `GET /healthz` (Node `fetch`) | Next.js server alive; deliberately independent of the backend |
| caddy | `GET http://127.0.0.1:2020/healthz` | Caddy serving |

Start order follows health: postgres → backend → frontend → caddy (`depends_on: condition: service_healthy`).
Verified: with PostgreSQL stopped, readiness → 503 while liveness stays 200 and the pages keep rendering; both
recover when the database is back. An SMTP failure records `FAILED` on the message and leaves the backend healthy.

## 6. Logging

- **Backend:** JSON lines (Elastic Common Schema) in the prod profile: `@timestamp`, `log.level`, `log.logger`,
  `service.name`, `message`, `http.request.id`. Contact logs contain only the message id and locale — never name,
  email, subject or message (verified by `ProdProfileTest` and by scanning the stack's logs).
- **Caddy:** JSON access log (client IP, method, URI, status, duration, request id); request bodies are never logged;
  `Authorization`/`Cookie` values are redacted by Caddy.
- All containers use the json-file driver with rotation (10 MB × 5 files).
- Note: IP addresses in Caddy's access log are personal data; the rotation above limits retention to a few days.

## 7. Rate limiting and scaling

The limiter (3 / 10 min, 10 / day per IP) is in memory, which is correct for the single backend instance of
Variant A. If more than one backend instance is ever needed, move the counters to PostgreSQL (no new technology): a
small table keyed by the salted IP hash with time buckets, checked and incremented in one statement
(`INSERT … ON CONFLICT … DO UPDATE … RETURNING`), and an hourly cleanup — or count recent `contact_message` rows per
`ip_hash`, which already exist with `created_at`.

## 8. CI — `.github/workflows/ci.yml`

Runs on every push to `main`, every pull request, manually, and as the first step of every deploy.

| Job | Steps |
|---|---|
| Backend · build & test | Java 25 (Temurin) → `./mvnw verify` (unit, MockMvc, real-HTTP and Testcontainers PostgreSQL tests); test reports uploaded on failure |
| Frontend · lint, types, test, build | Node 24 → `npm ci` → `npm run lint` → `npm run typecheck` → `npm test` → `npm run build` |
| Docker images · build | validate `deploy/compose.yml` and `deploy/Caddyfile`; `docker build` of `backend/` and `frontend/` (nothing pushed); on failure the end of the build log is shown as an annotation and in the job summary |

All three jobs are required; any failing step fails the run. Recommended: protect `main` and require these checks.

## 9. Images

| Image | Base | Notes |
|---|---|---|
| `backend/Dockerfile` | `eclipse-temurin:25-jdk-noble` → `25-jre-noble` | Tests skipped in the image (CI runs them); non-root `app` user; `SPRING_PROFILES_ACTIVE=prod`; `MaxRAMPercentage=75` |
| `frontend/Dockerfile` | `node:24-alpine` | Next.js standalone output (`NEXT_OUTPUT=standalone`); non-root `node` user; only `.next/cache` writable; `API_INTERNAL_URL` defaults to `http://backend:8080` (build and run time) |

In `compose.yml` both run with a read-only root filesystem (tmpfs for `/tmp` and the Next.js cache), all Linux
capabilities dropped and `no-new-privileges`. Neither image contains secrets (`.dockerignore` excludes `.env*`).

## 10. Deploy — `.github/workflows/deploy.yml`

Manual (`workflow_dispatch`) only:

1. Full CI on the selected commit.
2. Build both images and push them to GHCR as `ghcr.io/<owner>/<repo>/{backend,frontend}:<commit-sha>`.
3. Job in the GitHub Environment **`production`** (configure *required reviewers* so each deploy needs approval):
   SSH with a pinned host key, log in to GHCR with the short-lived job token, write `IMAGE_TAG=<commit-sha>` into the
   server's `.env`, `docker compose pull` and `up -d --wait` (waits for every health check), log out again.
4. Smoke test over HTTPS: `/az`, `/en` and `/api/v1/faqs?lang=az`.

Rollback: run the Deploy workflow on the previous commit (its images are still in GHCR), or on the server set the
previous `IMAGE_TAG` in `.env` and run `docker compose up -d --wait`.

Required in the `production` environment (created in Stage 5):

| Kind | Name | Purpose |
|---|---|---|
| Secret | `DEPLOY_SSH_KEY` | Private key of a dedicated deploy user on the server |
| Secret | `DEPLOY_KNOWN_HOSTS` | The server's host key line (`ssh-keyscan`, verified out of band) |
| Variable | `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH` | Server address, deploy user, directory with `compose.yml` + `.env` |
| Variable | `SITE_URL` | Public HTTPS URL used for the smoke test |

## 11. Production configuration

All values live in `deploy/.env` on the server only (template: `deploy/.env.example`, `chmod 600`, never committed —
§3 `.gitignore`). Compose refuses to start when a **required** value is missing (`${VAR:?}`); optional values have
defaults.

| Variable | Req? | Purpose |
|---|---|---|
| `DEVTECH_SITE_DOMAIN` | yes | Public host name(s) for Caddy's TLS certificate and vhost (comma-separated for several) |
| `DEVTECH_SITE_URL` | yes | Public canonical origin passed to the frontend as `SITE_URL` (see below) |
| `DEVTECH_IMAGE_REGISTRY` | no (default `ghcr.io/xedice616/devtech-website`) | GHCR namespace for the two images |
| `IMAGE_TAG` | yes | Image tag to run (commit SHA; the deploy workflow writes it — §10) |
| `POSTGRES_DB` | no (`devtech`) | Database name |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | user no (`devtech_admin`), **password yes** | Bootstrap superuser — init script, admin, backups only; never the app |
| `DEVTECH_FLYWAY_USERNAME` / `_PASSWORD` | username no (`devtech_owner`), **password yes** | Schema owner; Flyway migrates as this role |
| `DEVTECH_DB_USERNAME` / `_PASSWORD` | username no (`devtech_app`), **password yes** | Runtime role (no DDL); the app datasource |
| `DEVTECH_IP_HASH_SALT` | yes | Salt for the stored visitor-IP hash (blank ⇒ no IP stored) |
| `DEVTECH_MAIL_HOST/PORT/USERNAME/PASSWORD` | no (host blank ⇒ notifications off, port `587`) | Transactional SMTP provider |
| `DEVTECH_CONTACT_RECIPIENT_EMAIL` / `_FROM_EMAIL` | no (blank ⇒ notifications off, messages still stored) | Contact notification addresses |
| `DEVTECH_HTTP_PORT` / `DEVTECH_HTTPS_PORT` | no (`80`/`443`) | Host ports Caddy publishes (change only for local testing) |
| `DEVTECH_BACKEND_MEM_LIMIT` | no (`1g`) | Backend container memory ceiling; **also bounds the JVM heap** (`-XX:MaxRAMPercentage=75`) |
| `DEVTECH_FRONTEND_MEM_LIMIT` | no (`512m`) | Frontend container memory ceiling |
| `DEVTECH_POSTGRES_MEM_LIMIT` | no (`512m`) | PostgreSQL container memory ceiling |
| `DEVTECH_CADDY_MEM_LIMIT` | no (`128m`) | Caddy container memory ceiling |

Generate every password and the salt with e.g. `openssl rand -base64 32`. Passwords are read by Compose into
container environments only; they are never logged (Caddy redacts `Authorization`/`Cookie`; the backend keeps PG row
detail out of errors, §4).

**Memory limits.** The four defaults total ~2.2 GB, so a VPS with ~3 GB RAM leaves headroom for the OS. Tune each in
`.env` for your server; lowering the backend limit below ~640 MB risks the JVM OOM-ing on start, and too low a limit
anywhere causes SIGKILL/restart loops. Without a limit the backend JVM would size its heap to 75 % of the **host**'s
RAM, so keep `DEVTECH_BACKEND_MEM_LIMIT` set.

**Graceful shutdown.** The backend and PostgreSQL have `stop_grace_period: 30s`, matching Spring Boot's graceful
shutdown so in-flight requests and the async contact-email retry finish before SIGKILL on restart/redeploy.

`DEVTECH_SITE_URL` is the public canonical origin (e.g. `https://devtech.az`); Compose passes it to the frontend
container as `SITE_URL`. The frontend reads it at request time for canonical/hreflang URLs, Open Graph/Twitter image
URLs, the sitemap and JSON-LD. **No domain is hard-coded** — if `SITE_URL` is unset or not a valid `http(s)` URL the
site still serves, but it emits no absolute URLs, `sitemap.xml` is empty and `robots.txt` returns `Disallow: /`, so an
unconfigured or preview deployment is never indexed under the wrong host. `/robots.txt` and `/sitemap.xml` are
request-time (`force-dynamic`) routes; `/api/` is disallowed for crawlers. The `/{locale}/styleguide` page is
`noindex, nofollow`.

## 12. Local verification of the production stack (2026-12-05)

The stack ran locally with locally built images, a throw-away `.env` (random values) and `DEVTECH_SITE_DOMAIN=localhost`
(Caddy's internal CA) on ports 8088/8443; the test project and its volumes were removed afterwards. Results:

- All four services healthy with the hardening from `compose.yml`: frontend and backend read-only with all
  capabilities dropped, Caddy with only `NET_BIND_SERVICE`, all with `no-new-privileges`.
- `/` → 307 `/az`; `/az`, `/en`, `/api/v1/faqs?lang=az`, `/healthz` → 200; `http://…/az` → 308 to HTTPS;
  `/actuator/health` through Caddy is a Next.js page, never the backend.
- Headers on pages and API responses as in §2–§3.
- Spoofing: three contact posts with fake `X-Forwarded-For`, `X-Real-IP` and `Forwarded` values were all attributed to
  the real client — identical `ip_hash`, equal to SHA-256(salt + the client IP in Caddy's log) — and the rate limit hit
  on schedule.
- Single-emoji name → 400 `fullName.tooShort` (was a 500 before).
- 20 KB body, chunked or with `Content-Length` → backend problem+json 413; 100 KB chunked → Caddy 413.
- Same request id in the Caddy access log and the backend JSON log; client-supplied ids replaced.
- No test name, email, subject or message text in any container log.

## 13. Dependency updates — `.github/dependabot.yml`

Weekly PRs for Maven, npm, Dockerfile base images and GitHub Actions; minor/patch updates grouped per ecosystem,
majors one at a time. Major updates of TypeScript, ESLint and `@types/node` are ignored (ARCHITECTURE §3). The Caddy
and PostgreSQL images in `deploy/compose.yml` are pinned and updated by hand.

## 14. Server preparation & first deployment (Stage 6 — not yet performed)

Prerequisites on the VPS: Docker Engine with the Compose plugin, a firewall allowing only 22 (SSH, key-only), 80 and
443, and DNS `A`/`AAAA` records for `DEVTECH_SITE_DOMAIN` pointing at the server (Caddy needs them reachable to issue
the certificate).

1. **Deploy user & files.** Create a non-login deploy user owning `DEPLOY_PATH`; copy `deploy/compose.yml`,
   `deploy/Caddyfile` and `deploy/postgres/` there (the repository's `deploy/` tree). The app runs from GHCR images, so
   the source tree is not needed on the server.
2. **Secrets.** `cp .env.example .env && chmod 600 .env`, then fill every **required** value (§11). Generate passwords
   and the salt with `openssl rand -base64 32`. Leave SMTP/contact blank until a provider is chosen — the contact form
   still stores messages.
3. **First start.** `docker compose pull` (or build locally for a dry run) then `docker compose up -d --wait`.
   - On the **empty** `postgres-data` volume, `postgres/init/10-roles.sh` runs once and creates the `devtech_owner`
     and `devtech_app` roles. It runs **only** on first initialisation — later role/password changes are manual SQL.
   - The backend then runs Flyway as `devtech_owner`: `V1__schema.sql` creates the schema and `R__content_*.sql` load
     the **placeholder** bilingual content (ARCHITECTURE §18 — replace with approved content before launch).
   - `--wait` blocks until every health check passes (start order postgres → backend → frontend → caddy, §5).
4. **Verify** per §15, then point DNS / announce.

Images are pulled by tag (`IMAGE_TAG`), so a deploy is deterministic and the previous tag stays available for
rollback (§10). The GitHub Actions deploy workflow (§10) automates steps 3–4 once the `production` environment exists.

## 15. Post-deploy health & smoke verification

```bash
docker compose ps                         # every service "healthy"
docker compose logs --tail=50 backend     # Flyway "Successfully applied", no stack traces
```

Over the public domain (the deploy workflow runs the first three automatically, §10):

```bash
curl -sI  https://<domain>/az                         # 200, HSTS + CSP + nosniff headers
curl -sI  https://<domain>/en                         # 200
curl -s   "https://<domain>/api/v1/faqs?lang=az"      # JSON from backend+PostgreSQL (proves the full path)
curl -s    https://<domain>/robots.txt                # Allow: /, Disallow: /api/, Sitemap: …
curl -s    https://<domain>/sitemap.xml               # /az and /en with hreflang
curl -sI   http://<domain>/az                         # 308 → https
```

`/actuator/*` must **not** be reachable from outside (it is on the private `db`/`app` networks only); confirm a public
request to `/actuator/health` returns the Next.js 404 page, not backend JSON. Liveness/readiness are reachable only
inside the containers (§5).

## 16. Backup & recovery

- **What holds state:** the `postgres-data` volume (all content and contact messages) and the `caddy-data` volume
  (TLS certificates and the ACME account). `caddy-config` and the frontend cache are disposable.
- **Logical backup (recommended):** `pg_dump` as the superuser, kept off-box:
  ```bash
  docker compose exec -T postgres \
    pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom > devtech-$(date +%F).dump
  ```
  Automate daily (cron on the host) with rotation; the dump contains personal data (contact messages, IP hashes), so
  store it encrypted with restricted access.
- **Restore:** into a fresh database, `pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists
  devtech-<date>.dump`. Roles are recreated by `10-roles.sh` on a new volume; a logical restore does not need them
  reset. Verify with §15 afterwards.
- **Certificates:** losing `caddy-data` only triggers re-issuance from Let's Encrypt (mind the rate limits); keeping
  the volume across deploys avoids that.
- **Backups are not yet scheduled** — this is a procedure for Stage 6, not an automated job.

## 17. Troubleshooting

| Symptom | Likely cause | Action |
|---|---|---|
| `docker compose up` exits: `Set <VAR> in .env` | a required variable is blank | fill it in `.env` (§11) |
| backend unhealthy, logs show Flyway auth failure | `DEVTECH_FLYWAY_*` do not match the roles created on first init | fix `.env`, or (if the roles were created with other passwords) `ALTER ROLE … PASSWORD` as the superuser |
| backend unhealthy, `permission denied` in logs | role privileges off (e.g. volume restored without `afterMigrate.sql` grants) | redeploy the current image so the Flyway callback re-runs; it is idempotent |
| backend restarts repeatedly, exit 137 | `DEVTECH_BACKEND_MEM_LIMIT` too low (OOMKill) | raise it in `.env` (§11) |
| Caddy cannot get a certificate | DNS not pointing at the server, or 80/443 blocked | fix DNS/firewall; check `docker compose logs caddy` |
| pages 200 but data sections show "temporarily unavailable" | backend or DB down; the frontend degrades by design | check `docker compose ps` and backend logs — the site stays up |
| contact form returns the failure banner | `API_INTERNAL_URL` missing at build (no `/api` rewrite) or backend down | the image is built with the default `http://backend:8080`; check the backend |
| no indexing / empty `sitemap.xml` | `DEVTECH_SITE_URL` unset or not a valid `http(s)` URL | set it in `.env` (§11) and restart the frontend |
| contact notifications not sent, messages still stored | SMTP/contact addresses blank or SMTP unreachable | set `DEVTECH_MAIL_*` and `DEVTECH_CONTACT_*`; messages retry and are never lost |
