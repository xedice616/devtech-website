# DevTech Website — REST API

> Status: Phase 2B — error format, `?lang=` handling, health, OpenAPI and the six content endpoints implemented
> (served content is clearly marked placeholder data). Contact: Phase 3.
> The live contract is the generated OpenAPI spec (`/v3/api-docs`, Swagger UI at
> `/swagger-ui.html` — enabled locally and in CI, disabled in production by default).

Base path: `/api/v1`. All endpoints are public; there is no authentication.

## Conventions

| Topic | Rule |
|---|---|
| Language | `?lang=az\|en` (case-insensitive). Missing → `az`. Unsupported → `400` with error code `lang.invalid`. |
| Fallback | Per item: if the requested translation is missing, the `az` text is returned and the item's `locale` field says which language was served. An item with neither is left out (and logged). Exception: partners are always listed — without any translation their `description` is `null` and `locale` equals the requested language. |
| Filtering | Only published items (`is_published = true`). |
| Ordering | `display_order` ascending, ties by id. Stories **without** a category filter: `occurred_on` descending, undated items (member stories) last, then `display_order`. |
| Shape | Plain JSON arrays. No pagination (small datasets). |
| Caching | Content responses send `Cache-Control: public, max-age=300`. |
| Errors | RFC 9457 `application/problem+json`. Unknown filter value (e.g. `category=ADMIN`) → `400` with code `category.invalid`. Error responses carry no `Cache-Control`. |
| Field names | camelCase in JSON. |

## Content endpoints

| Method | Path | Query parameters | Section |
|---|---|---|---|
| GET | `/tracks` | `lang` | Find Your Path |
| GET | `/people` | `lang`, `category` = `TEAM` \| `MENTOR` \| `SPEAKER` (optional; comma-separated `MENTOR,SPEAKER` or repeated; omitted → all) | Team · Mentors & Speakers |
| GET | `/projects` | `lang` | Projects (includes full description for the detail dialog) |
| GET | `/stories` | `lang`, `category` = `ACTIVITY` \| `MEMBER_STORY` (optional; omitted → both) | Stories |
| GET | `/partners` | `lang` | Partners |
| GET | `/faqs` | `lang` | FAQ |

### Example — `GET /api/v1/tracks?lang=en`

```json
[
  {
    "slug": "backend",
    "locale": "en",
    "title": "Backend with Java",
    "shortDescription": "…",
    "description": "…",
    "skills": ["REST APIs", "…"],
    "level": "INTERMEDIATE",
    "technologies": ["Java", "Spring Boot", "PostgreSQL"],
    "iconKey": "server"
  }
]
```

### Response fields

| Resource | Fields |
|---|---|
| Track | `slug, locale, title, shortDescription, description, skills[], level, technologies[], iconKey` |
| Person | `slug, locale, category, fullName, roleTitle, organization, bio, photoUrl, linkedinUrl, githubUrl, websiteUrl` |
| Project | `slug, locale, title, summary, description, status, techStack[], coverImageUrl, repoUrl, liveUrl, year` |
| Story | `slug, locale, category, title, summary, body, occurredOn, coverImageUrl, externalUrl, activityType, location, subjectName, subjectRole, subjectPhotoUrl` (category-specific fields are `null` when not applicable) |
| Partner | `slug, locale, name, description, logoUrl, websiteUrl, tier` |
| FAQ | `slug, locale, question, answer` |

Enum values (`level`, `category`, `status`, `activityType`, `tier`) are returned as codes and translated by the frontend.

## Contact endpoint

### `POST /api/v1/contact`

Request:

```json
{
  "fullName": "string (2–100)",
  "email": "valid email (≤ 254)",
  "subject": "string (3–150, line breaks removed)",
  "message": "string (10–5000)",
  "locale": "az | en",
  "website": ""
}
```

`website` is a honeypot field — hidden from humans, must be empty.

| Status | Meaning |
|---|---|
| `202 Accepted` | Message stored; notification email will be sent (or retried). Also returned when the honeypot is filled (silently discarded). |
| `400 Bad Request` | Validation failed — see error format. |
| `429 Too Many Requests` | Rate limit exceeded (3 per 10 minutes, 10 per day, per IP). `Retry-After` header included. |

### Validation error format

```json
{
  "type": "urn:devtech:problem:validation",
  "title": "Validation failed",
  "detail": "The request contains invalid fields.",
  "status": 400,
  "errors": [
    { "field": "email", "code": "email.invalid" },
    { "field": "message", "code": "message.tooShort" }
  ]
}
```

Error **codes** (not human text) are returned; the frontend translates them into AZ/EN.
Codes follow `<field>.<reason>`; reasons implemented in Phase 1: `required`, `invalid`, `tooShort`, `tooLong`
(other constraints: the constraint name, e.g. `min`). The contact-specific list is finalized in Phase 3.
Problem types are URNs (`urn:devtech:problem:validation`, `urn:devtech:problem:internal-error`) until a domain is confirmed.
Other errors (404, 405, malformed JSON) are also returned as `application/problem+json`; `500` responses never include internal details.

## Operational endpoints

| Method | Path | Notes |
|---|---|---|
| GET | `/actuator/health` | Only actuator endpoint exposed |
| GET | `/v3/api-docs`, `/swagger-ui.html` | Local / CI only by default |
