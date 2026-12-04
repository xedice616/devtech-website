# DevTech Website — Content Guide

How to add or change website content (learning tracks, people, projects, stories, partners, FAQ)
**without** an admin panel.

> Status: **in use** (Phase 2B). All six content files exist and currently hold **placeholder** content
> (marked "Nümunə" / "Sample" / "[Placeholder]") that must be replaced with approved real content before launch.

## Where content lives

| What | Where |
|---|---|
| Section content (tracks, people, projects, stories, partners, FAQ) | `backend/src/main/resources/db/migration/R__content_<area>.sql` |
| Fixed UI text (navigation, buttons, Hero/About copy, labels, enum names) | `frontend/messages/az.json` and `frontend/messages/en.json` |
| Images | `frontend/public/images/<area>/` (or an external CDN URL) |
| Official logo | `frontend/public/brand/` — official files only, never modified |

Planned content files:

```
R__content_tracks.sql     R__content_people.sql     R__content_projects.sql
R__content_stories.sql    R__content_partners.sql   R__content_faqs.sql
```

## How the content files work

- Each `R__content_<area>.sql` file is the **complete, current content** of one area.
- Flyway re-runs a repeatable (`R__`) migration whenever its contents change. The file first deletes the
  area's rows, then inserts everything again, in a single transaction. Translations are removed automatically
  (foreign keys with `ON DELETE CASCADE`).
- **Never** put content into versioned `V<n>__*.sql` files — those are for schema changes only and must not be
  edited after release.

## Example: adding a learning track

Each file has two blocks: base rows (language-independent fields), then translations joined to them by `slug`.
To add an item, add one row to each block — one base row and **two** translation rows (`az` and `en`):

```sql
INSERT INTO learning_track (slug, display_order, level, technologies, icon_key) VALUES
    ('backend',  10, 'BEGINNER', ARRAY['Java', 'Spring Boot', 'PostgreSQL'], 'server'),
    ('devops',   50, 'ADVANCED', ARRAY['Docker', 'Linux'],                   'cloud');   -- new

INSERT INTO learning_track_translation (learning_track_id, locale, title, short_description, description, skills)
SELECT t.id, v.locale, v.title, v.short_description, v.description, v.skills
FROM (VALUES
    -- …existing rows…
    ('devops', 'az', 'DevOps', 'Qısa təsvir…', 'Ətraflı təsvir…', ARRAY['CI/CD', 'Konteynerlər']),   -- new
    ('devops', 'en', 'DevOps', 'Short description…', 'Full description…', ARRAY['CI/CD', 'Containers'])  -- new
) AS v (slug, locale, title, short_description, description, skills)
JOIN learning_track t ON t.slug = v.slug;
```

A misspelled slug in the translation block silently matches nothing — the completeness test
(`ContentTranslationCompletenessTest`, part of `./mvnw verify` and CI) then fails because the item lacks a translation.

Area-specific notes:
- **Partners:** `description` is optional. A partner may have no translation rows at all, but never just one language.
- **People:** never add a real person's name, photo or profile links without their consent.

## Rules for every content item

1. **Both languages are required.** Every published item needs an `az` **and** an `en` translation row.
   CI fails if one is missing.
2. **`slug`** — lowercase, hyphen-separated, unique, stable (e.g. `backend-java`). Do not change slugs casually.
3. **`display_order`** — controls order within a section (lower first). Leave gaps (10, 20, 30…) to make insertions easy.
4. **`is_published`** — set to `false` to hide an item without deleting it.
5. **Proper nouns stay language-independent** — people's names, partner names, technology names
   (e.g. `Java`, `React`) live in the base table, not in translations.
6. **Plain text only** — no HTML in text fields. Use blank lines for paragraphs where the field supports it.
7. **Images** — put the file in `frontend/public/images/<area>/` and store the path, e.g. `/images/people/jane-doe.webp`.
   Prefer WebP/AVIF, reasonable dimensions, and descriptive file names.

## Stories: two categories

| Category | Use for | Required extra fields |
|---|---|---|
| `ACTIVITY` | Workshops, hackathons, ideathons, events, collaborations | `activity_type`, `occurred_on`; translated `location` |
| `MEMBER_STORY` | Achievements, learning journeys, success stories | `subject_name`; translated `subject_role`; optional `subject_photo_url` |

## Workflow

1. Create a branch.
2. Edit the relevant `R__content_<area>.sql` file (and add images if needed).
3. Run the backend locally — Flyway applies the change on startup; check the result in the browser or Swagger.
4. Open a pull request. Reviewers check **both** languages for accuracy and consistency.
5. After merge and deploy, the website shows the new content once its cache refreshes (up to ~1 hour).

## Fixed UI text

Edit `frontend/messages/az.json` and `frontend/messages/en.json`. Keys must exist in **both** files; the
frontend build checks this.
