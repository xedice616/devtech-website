# DevTech Website — User Journeys (V1)

> Status: **Phase 2 deliverable — for review** (2026-12-05).
> All journeys run on the approved V1 site: public, single page, bilingual, no accounts.
> Where the Phase 2 request asked for a journey that needs V2 features (event registration, admin panel), the **V1
> equivalent** is described, and the V2 version is listed only as a backlog note.
>
> Personas: [USER-PERSONAS.md](USER-PERSONAS.md) · Structure: [INFORMATION-ARCHITECTURE.md](INFORMATION-ARCHITECTURE.md)

## Overview

| # | Journey (as requested) | V1 form | Personas |
|---|---|---|---|
| J1 | Visiting the platform for the first time | First visit and language | P1, P5 |
| J2 | Learning about DevTech | Understanding the community | P1, P3, P4, P5 |
| J3 | Joining community activities | Getting involved through contact or an external activity link | P1, P2, P3, P4 |
| J4 | Registering for events | Finding an activity and following DevTech's external registration link (no registration on this site) | P1, P2 |
| J5 | Learning about mentors and the team | Exploring the people | P2, P3 |
| J6 | Managing content from the admin panel | Content maintainer updates content through the repository (no admin panel in V1) | P6 |

Notation: **Step → system response**. "Pain point guard" lists what the design does to prevent a known frustration.

---

## J1 — First visit and language

**Persona:** P1 (on a phone, AZ), P5 (EN)
**Entry:** a shared link to `/`, a section link, or a search result.

| # | Step | System response |
|---|---|---|
| 1 | Opens `devtech…/` | Redirects to `/az` or `/en` from the browser language (fallback `/az`) |
| 2 | The page loads | Hero shows the logo, a one-sentence value statement and two CTAs: *Find your path*, *Contact us*. Server-rendered and cached, so the first paint is fast |
| 3 | P5 sees Azerbaijani on a non-AZ browser, or chooses to switch | The switcher (always visible in the header, top right) goes to `/en#home`. Everything, including content, is now English |
| 4 | Scrolls | The sticky header shows which section is active. Sections reveal subtly (instant with reduced motion) |
| 5 | Opens a shared section link like `/en#projects` | Lands directly on Projects, with the heading not hidden under the header |

**Success:** within the first screen the visitor knows what DevTech is and is reading in their language.
**Pain point guards:** the redirect never traps the visitor (the switcher is always available); no splash screen; no cookie banner, since V1 has no analytics or tracking cookies.

## J2 — Understanding the community

**Persona:** P1, P3, P4, P5

| # | Step | System response |
|---|---|---|
| 1 | Reads About | Mission, activities and audience in plain language. Verified figures only, if any |
| 2 | Clicks *Meet the team*, or continues scrolling | Team and Mentors & Speakers show real people with roles and organisations |
| 3 | Scans Projects and Stories | Evidence of activity: projects with status and tech stack; activities with dates and places; member stories |
| 4 | Checks Partners | Partner logos by tier, or an empty state inviting partnership |
| 5 | Opens FAQ | Accordion answers to common questions (topics are decided by DevTech, e.g. who can join) |
| 6 | Still has a question | *Didn't find your answer?* → `#contact` |

**Success:** the visitor can explain what DevTech does and judge its credibility without leaving the page.
**Pain point guards:** consistent section structure (eyebrow → heading → content); no empty or broken sections (empty states, per-section error fallback).

## J3 — Getting involved (V1 form of "joining community activities")

**Persona:** P1 (wants to join), P3 (wants to mentor or speak), P4 (wants to partner), P2 (wants to bring a friend)

V1 has no membership sign-up. "Joining" means **starting a conversation with the team**, or taking part in an activity that DevTech organises through its own external channels.

| # | Step | System response |
|---|---|---|
| 1a | P1 expands a track in Find Your Path → *Questions about this track?* | Scrolls to Contact; subject pre-filled with the track title (editable) |
| 1b | P3 in Mentors & Speakers → *Want to mentor or speak?* | Scrolls to Contact; subject "Mentoring / speaking" |
| 1c | P4 in Partners → *Become a partner* | Scrolls to Contact; subject "Partnership" |
| 2 | Fills full name, email, subject, message | Inline validation in the page language (required, valid email, length limits) |
| 3 | Submits | The button shows a busy state and is disabled against double submits |
| 4 | Backend accepts (`202`) | A success message in the page language: the team has received the message and will reply by email. The form resets |
| 4′ | Validation error (`400`) | The affected fields show localized messages mapped from error codes; focus moves to the first invalid field |
| 4″ | Too many attempts (`429`) | A friendly "Please try again later" message; the entered text is kept |
| 4‴ | Server or network error | "Something went wrong, please try again"; the entered text is kept |
| 5 | Behind the scenes | The message is saved first, then emailed to the team inbox (with retries if email fails); the team replies by email |

**Success:** the message reaches the team even if email delivery temporarily fails; the visitor gets a clear confirmation.
**Pain point guards:** no account needed; nothing typed is lost on error; the honeypot is invisible to people and assistive tech.

## J4 — Upcoming activities (V1 form of "registering for events")

**Persona:** P1, P2
**V1 boundary:** this site does **not** register attendees. If DevTech runs registration on its own external page, an activity can link to it through its existing `external_url` field. This depends on open question 2 in [PRODUCT-STRATEGY.md §10](PRODUCT-STRATEGY.md#10-open-questions).

| # | Step | System response |
|---|---|---|
| 1 | Goes to Stories → **Community Activities** tab | Activities sorted newest first; an activity with a future `occurred_on` shows an **Upcoming** label |
| 2 | Opens the activity | Dialog: type, date, location, description |
| 3 | Clicks *Details / register* (only if `external_url` exists) | Opens DevTech's external page in a new tab, clearly marked as external |
| 3′ | No `external_url` | No register button; the dialog offers *Ask about this event* → `#contact` with the event title as subject |

**Success:** visitors can find upcoming activities and reach the official registration channel, without the site pretending to handle registration.
**V2 backlog:** in-site event registration with accounts, capacity and reminders ([PRODUCT-STRATEGY.md §9](PRODUCT-STRATEGY.md#9-future-development-v2-backlog)).

## J5 — Exploring the people

**Persona:** P3 (checking the community before mentoring), P2 (finding a team member)

| # | Step | System response |
|---|---|---|
| 1 | Clicks **Team** in the header | Scrolls to Team; cards with photo, name and role; links only where present |
| 2 | Expands a person's bio (if present) | Bio shown in place |
| 3 | Moves on to **Mentors** | Mentors & Speakers cards with organisation and a *Mentor* / *Speaker* badge |
| 4 | Follows LinkedIn, GitHub or a website | Opens in a new tab, marked as external |
| 5 | Wants to contribute | *Want to mentor or speak?* → Contact (see J3) |

**Success:** the visitor recognises real, identifiable people behind DevTech.
**Pain point guards:** no fake avatars (initials placeholder when there's no photo); consistent card layout across Team and Mentors.

## J6 — Updating content (V1 form of "managing content from the admin panel")

**Persona:** P6 — content maintainer
**V1 boundary:** there is no admin panel (approved decision). Content is managed through the repository; the full procedure is in [CONTENT-GUIDE.md](CONTENT-GUIDE.md).

| # | Step | System response |
|---|---|---|
| 1 | Creates a branch | — |
| 2 | Edits the relevant `R__content_<area>.sql` (e.g. adds a new activity with AZ and EN translations) and adds images to `frontend/public/images/<area>/` | — |
| 3 | Starts the stack locally (`docker compose up`, backend, frontend) | Flyway re-applies the changed content file; database constraints reject invalid data (slug format, missing required fields, wrong category fields) |
| 4 | Checks the result in both `/az` and `/en` | The new item appears in the right section and order |
| 5 | Opens a pull request | CI runs the tests, including the **translation-completeness test**: a missing AZ or EN translation fails the build |
| 6 | A reviewer checks both languages and merges | — |
| 7 | Deploy | The site shows the change once its cache refreshes (up to ~1 hour) |

To **hide** an item without deleting it, set `is_published = false`.

**Success:** content changes are safe, reviewed, bilingual and reversible through git history.
**V2 backlog:** an in-app admin panel with an Administrator role ([PRODUCT-STRATEGY.md §9](PRODUCT-STRATEGY.md#9-future-development-v2-backlog)).
