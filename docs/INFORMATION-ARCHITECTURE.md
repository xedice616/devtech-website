# DevTech Website — Information Architecture (V1)

> Status: **Phase 2 deliverable — for review** (2026-12-05).
> Scope: the approved V1 architecture. It is a single page per language, there are no authenticated areas, and
> details open in dialogs rather than routes. See [ARCHITECTURE.md §5](ARCHITECTURE.md#5-frontend-architecture).

## 1. Site map

V1 has **one content page per language**, plus technical routes.

```mermaid
flowchart TD
    ROOT["/  (redirect by Accept-Language, fallback az)"] --> AZ["/az — landing page"]
    ROOT --> EN["/en — landing page"]
    AZ <-->|language switcher keeps #section| EN

    subgraph PAGE["Landing page (identical structure in /az and /en)"]
        H["#home — Hero"] --> A["#about — About"] --> P["#paths — Find Your Path"]
        P --> T["#team — Team"] --> M["#mentors — Mentors & Speakers"]
        M --> PR["#projects — Projects"] --> S["#stories — Stories"]
        S --> PA["#partners — Partners"] --> F["#faq — FAQ"] --> C["#contact — Contact"]
    end
    AZ --- PAGE
    EN --- PAGE

    PR -.->|dialog| PRD["Project details (dialog)"]
    S -.->|dialog| SD["Story details (dialog)"]
    P -.->|expand in place| PD["Track details (expanded card)"]

    NF["/az/*, /en/* unknown → localized 404 with link home"]
    TECH["/sitemap.xml · /robots.txt (technical, no UI)"]
```

### Public vs. authenticated areas

| Area | V1 | Notes |
|---|---|---|
| Public | **Everything**: `/az`, `/en`, all sections, dialogs, contact form, 404 | No registration or login anywhere |
| Authenticated | **None** | Accounts, roles and admin areas are V2 backlog items ([PRODUCT-STRATEGY.md §9](PRODUCT-STRATEGY.md#9-future-development-v2-backlog)) |
| Operational (outside the site) | Repository + content migrations; team inbox for contact emails | Not part of the website UI |

## 2. URL scheme

| URL | Purpose |
|---|---|
| `/` | Redirects to `/az` or `/en` by browser language (fallback `/az`) |
| `/az`, `/en` | Landing page in that language |
| `/{locale}#{section}` | Shareable link to a section (e.g. `/en#projects`) |
| `/{locale}/anything-else` | Localized 404 page |
| `/sitemap.xml`, `/robots.txt` | Technical SEO files |

**Section anchors** are the same in both languages and never translated, so links survive a language switch:
`home · about · paths · team · mentors · projects · stories · partners · faq · contact`.

**Dialogs have no URL.** Opening a project or story keeps the page URL at its section. This keeps the approved single-page model; deep links per item are a V2 candidate.

## 3. Navigation system

### 3.1 Header (all screen sizes)

| Element | Behaviour |
|---|---|
| Logo (official file) | Links to `#home`; accessible name "DevTech — home" |
| Primary links (desktop) | **About · Find Your Path · Team · Mentors · Projects · Stories · FAQ** |
| Contact button | Visually distinct; links to `#contact` |
| Language switcher | Shows the *other* language (`EN` on `/az`, `AZ` on `/en`); links to `/{other}#{current-section}`; `hreflang` set; announced as "Switch to English" / "Azərbaycan dilinə keç" |
| Active-section indicator | The link of the section currently in view is highlighted (`aria-current="location"`) |
| Sticky behaviour | The header stays visible; anchor targets are offset so headings aren't hidden under it |

**Why Partners and Home aren't in the desktop header:** ten links plus a switcher and button would overload the header and wrap in Azerbaijani. Home is the logo. Partners is reached by scrolling, and it's listed in the mobile menu and the footer. This is a UX decision only; Partners keeps its full section.

### 3.2 Mobile and tablet menu

- A menu button (≥ 44×44 px, `aria-expanded`, `aria-controls`) opens a full-screen panel.
- The panel lists **all 10 sections** in page order, with the Contact button and language switcher at the bottom.
- Focus is trapped while it's open. `Esc` closes it, and closing returns focus to the button. Choosing a link closes the panel and scrolls to the section.

### 3.3 Footer

| Column | Content |
|---|---|
| Brand | Official logo, one-sentence description (UI message) |
| Sections | All 10 anchors |
| Contact | "Write to us" → `#contact` |
| Channels | Official DevTech social/community links **only if supplied** (open question in PRODUCT-STRATEGY §10) |
| Bottom bar | © year DevTech · language switcher |

### 3.4 In-page links between sections

| From | Link | To | Purpose |
|---|---|---|---|
| Hero | Primary CTA "Find your path" | `#paths` | Orientation for students (P1) |
| Hero | Secondary CTA "Contact us" | `#contact` | Direct contact (P3, P4) |
| About | "Meet the team" | `#team` | Proof of people |
| Find Your Path (expanded track) | "Questions about this track?" | `#contact`, subject pre-filled with the track title | Turns interest into contact |
| Mentors & Speakers | "Want to mentor or speak?" | `#contact`, subject pre-filled "Mentoring / speaking" | P3 conversion |
| Partners | "Become a partner" | `#contact`, subject pre-filled "Partnership" | P4 conversion |
| FAQ | "Didn't find your answer?" | `#contact` | Fallback |
| Story card (activity, upcoming, with `external_url`) | "Details / register" (external, opens new tab, marked as external) | DevTech's external page | Registration happens off-site (see PRODUCT-STRATEGY §7.4) |

The subject is pre-filled on the client only and stays fully editable. No API change is involved.

## 4. Page structure (section order and purpose)

| # | Anchor | Section | Purpose | Data source |
|---|---|---|---|---|
| 1 | `#home` | Hero | What DevTech is, in one sentence; two CTAs | UI messages (static) |
| 2 | `#about` | About | Mission, what the community does, who it's for | UI messages (static); optional verified figures |
| 3 | `#paths` | Find Your Path | Learning tracks with level, skills, technologies | `GET /api/v1/tracks` |
| 4 | `#team` | Team | Core team members | `GET /api/v1/people?category=TEAM` |
| 5 | `#mentors` | Mentors & Speakers | Mentors and speakers, each with a role badge | `GET /api/v1/people?category=MENTOR,SPEAKER` |
| 6 | `#projects` | Projects | Community projects; details in a dialog | `GET /api/v1/projects` |
| 7 | `#stories` | Stories | Tabs: **Community Activities** / **Member Stories**; details in a dialog | `GET /api/v1/stories` (both categories; filtered client-side) |
| 8 | `#partners` | Partners | Partner logos grouped by tier | `GET /api/v1/partners` |
| 9 | `#faq` | FAQ | Accordion of questions | `GET /api/v1/faqs` |
| 10 | `#contact` | Contact | Form: full name, email, subject, message | `POST /api/v1/contact` (Phase 3) |
| — | — | Footer | Navigation, brand, channels | UI messages (static) |

**Stories fetch decision:** one request without `category` returns both categories (API.md). The tabs filter on the client. This avoids a second request and keeps tab switching instant. The API's `category` filter stays available.

## 5. Content hierarchy per section

Every section follows the same pattern so it reads as one system while each keeps its own layout:

```
Section
├── Eyebrow label (short, uppercase)  — UI message
├── Heading (h2)                       — UI message
├── Intro sentence (optional)          — UI message
├── Content block                      — API data (cards, list, accordion, form)
└── Section CTA (optional)             — UI message + in-page link
```

Heading levels: one `h1` in the Hero, `h2` per section, `h3` per card title, and the dialog title as the dialog's heading.

## 6. Section → API mapping

Every visible field comes from an existing API field ([API.md](API.md)) or a UI message. **No new fields are required.** This is the input for Phase 2B.

| Section | Card or summary shows | Details show | API fields used |
|---|---|---|---|
| Find Your Path | `iconKey` icon, `title`, `level` label, `shortDescription`, `technologies` (chips) | expanded: `description`, `skills` (list) | Track: all fields |
| Team | `photoUrl`, `fullName`, `roleTitle`, links (`linkedinUrl`, `githubUrl`, `websiteUrl` if present) | `bio` (expand, if present) | Person |
| Mentors & Speakers | as Team, plus a `category` badge (Mentor / Speaker) and `organization` | `bio` | Person |
| Projects | `coverImageUrl`, `title`, `summary`, `status` label, `techStack` (first few chips), `year` | dialog: `description`, full `techStack`, `repoUrl`, `liveUrl` | Project |
| Stories: Activities | `coverImageUrl`, `activityType` label, `title`, `occurredOn`, `location`, `summary` | dialog: `body`, `externalUrl` | Story (ACTIVITY) |
| Stories: Member Stories | `subjectPhotoUrl`, `subjectName`, `subjectRole`, `title`, `summary` | dialog: `body`, `externalUrl` | Story (MEMBER_STORY) |
| Partners | `logoUrl` (alt = `name`), link to `websiteUrl`; grouped by `tier` | `description` as supporting text if present | Partner |
| FAQ | `question` | `answer` (accordion panel) | FAQ |

The enum labels (`level`, `status`, `category`, `activityType`, `tier`) come from UI messages in both languages. If an item's `locale` differs from the page language (fallback), the element gets `lang="az"`.

## 7. States

| State | Behaviour |
|---|---|
| Normal | Section renders its items in `display_order` |
| **Empty** (no published items) | The section stays, so the anchor and navigation keep working, and shows a short message with a relevant CTA. Examples: Projects "Projects will appear here soon"; Partners "Interested in partnering? Contact us"; Stories (per tab) "No stories in this category yet" |
| **Section error** (that API call failed) | The section shows a neutral message ("This section is temporarily unavailable") and the rest of the page is unaffected (ARCHITECTURE §5) |
| Missing image | A neutral placeholder: initials for people, the partner name as text for logos, a plain surface for covers. No stock imagery |
| Missing optional field | The element is omitted, never shown empty (e.g. no GitHub icon without `githubUrl`) |
| Contact form | idle → client validation errors → submitting → success / validation error from server (codes → localized text) / rate limited (429) / server error. Details: UX-WIREFRAMES §11 |
| 404 | Localized message, logo, "Back to home" → `/{locale}` |

## 8. Language behaviour summary

- The language is decided by the URL (`/az` or `/en`), the only source of truth. Every API call passes `?lang=`.
- The switcher keeps the current section hash. Dialogs and expanded cards close on switch, because the page reloads in the other language.
- All UI text comes from `messages/az.json` and `messages/en.json`; content comes from the API.
- Longer strings (Azerbaijani and English differ in length) must not break layouts; this is checked in Phase 6.
