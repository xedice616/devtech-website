# DevTech Website — Product Strategy (V1)

> Status: **Phase 2 deliverable — for review** (2026-12-05).
> Scope: the approved V1 architecture only ([ARCHITECTURE.md](ARCHITECTURE.md)). This document does not change any
> technical decision. Items outside V1 appear only in [§9 Future development (V2 backlog)](#9-future-development-v2-backlog).
>
> Related: [USER-PERSONAS.md](USER-PERSONAS.md) · [INFORMATION-ARCHITECTURE.md](INFORMATION-ARCHITECTURE.md) ·
> [USER-JOURNEYS.md](USER-JOURNEYS.md) · [UX-WIREFRAMES.md](UX-WIREFRAMES.md)

## 1. Product definition

**What V1 is:** the official public website of the DevTech technology community. It is a single, bilingual (AZ/EN) landing page that presents the community, its learning directions, people, projects, activities and partners. It gives visitors one clear way to get in touch: the contact form.

**What V1 is not:** it is not a platform with accounts, a learning system, an event-registration system or a content-management tool. Everything a visitor needs is public. Content is maintained by the DevTech team through version-controlled files ([CONTENT-GUIDE.md](CONTENT-GUIDE.md)).

### Purpose

1. **Credibility:** give DevTech an official, trustworthy digital identity. Students, partners and speakers should be able to check it before engaging.
2. **Orientation:** help students discover technology fields and see where they could start (Find Your Path).
3. **Proof of activity:** show that the community is real and active through its team, mentors, projects, events and member stories.
4. **Contact:** turn interest into a conversation through one simple, reliable contact form.

### Value proposition

| For | DevTech's website offers | Instead of |
|---|---|---|
| Students | A clear picture of the technology tracks, the people behind the community and what members have built and achieved | Scattered social-media posts with no structure |
| Potential mentors and speakers | Evidence of an organised community, and a direct way to offer their time | Cold messages without context |
| Partners and companies | A credible overview of activities, reach and existing partners, plus a contact channel | Pitch decks shared one by one |
| The DevTech team | One authoritative place to point everyone to, kept up to date through simple, reviewable changes | Re-explaining the community in every conversation |

## 2. Target audiences

These are summarised here; [USER-PERSONAS.md](USER-PERSONAS.md) describes each in detail.

| Priority | Audience | Primary need on the site |
|---|---|---|
| **Primary** | University and school students interested in technology (mostly AZ-speaking) | Understand what DevTech is, find a direction, see how to get involved |
| **Primary** | Current community members | See their work and stories represented; share the site with others |
| **Secondary** | Industry professionals (potential mentors and speakers) | Judge whether the community is worth their time; make contact |
| **Secondary** | Companies and organisations (potential partners) | Judge credibility and activity; make contact |
| **Secondary** | English-speaking visitors (international partners, exchange students, speakers) | The same information, fully in English |
| **Internal** | DevTech content maintainers | Update content safely without an admin panel |

## 3. V1 feature prioritisation (MoSCoW)

Every item maps to the approved architecture. Nothing is added for visual effect alone.

| Priority | Feature | Architecture reference |
|---|---|---|
| **Must** | Single-page site with the 10 sections in the approved order | §2, §5 |
| **Must** | Full AZ/EN support: URL per language (`/az`, `/en`), visible language switcher that keeps the current section | §5, §10 |
| **Must** | Accessible responsive navigation with anchor scrolling and active-section indicator (respects reduced motion) | §5 |
| **Must** | Content sections fed by the bilingual content API: Find Your Path, Team, Mentors & Speakers, Projects, Stories (both categories), Partners, FAQ | §8–§9, API.md |
| **Must** | Contact form: validation in both languages, saved before email, localized confirmation, honeypot, rate limiting | §11 |
| **Must** | Official logo, used unmodified | §15 |
| **Should** | Project and story details in accessible dialogs (no routes) | §5 |
| **Should** | Stories filter: Community Activities / Member Stories | §8, API.md (`category`) |
| **Should** | SEO: `hreflang`, canonical, sitemap, Open Graph, `Organization` + `FAQPage` structured data | §5, §14 Phase 6 |
| **Should** | Per-section fallback if one content request fails | §5 |
| **Could** | "Upcoming" label on an activity whose `occurred_on` is in the future, with its `external_url` as the call to action (see §7) | §8 (existing fields) |
| **Won't (V1)** | Accounts, login, roles, admin panel, event registration, newsletter, comments, search, blog routes, analytics | Out of scope; see §9 |

## 4. Roles in V1

V1 has exactly **one end-user role** and **one internal operational role**. Neither needs authentication inside the application.

| Role | Who | Can do | Can see | How |
|---|---|---|---|---|
| **Visitor** | Anyone on the internet | Browse all sections in AZ or EN; open project/story details; follow external links; submit the contact form | All **published** content; their own contact confirmation | Public website, no registration |
| **Content maintainer** (not an app role) | DevTech team members with repository access | Add, edit, hide or remove content and translations; replace images; review changes | Repository, local development environment | Git pull requests + Flyway content migrations ([CONTENT-GUIDE.md](CONTENT-GUIDE.md)) |
| **Contact recipient** (not an app role) | The DevTech team inbox (`DEVTECH_CONTACT_RECIPIENT_EMAIL`) | Receive contact notifications; reply using Reply-To | Contact notification emails | Email; no in-app message viewer (approved decision) |

**Mentors, speakers and team members appear as content, not as users.** They don't log in. Their profiles are published by the content maintainers.

The roles in the Phase 2 request (*Registered Student, Community Member, Mentor, Administrator*) need authentication and are recorded as V2 candidates in §9.

## 5. Where this phase sits in the roadmap

[ARCHITECTURE.md §14](ARCHITECTURE.md#14-roadmap) defines Phase 2 as **"Bilingual content API"**, and that remains unchanged. This product and UX work is the **documentation step that precedes the implementation**. It fixes *what each section shows*, so the API delivers exactly the fields the interface needs.

| Step | Content | Status |
|---|---|---|
| **Phase 2A: Product & UX architecture** | These five documents | This deliverable, for review |
| **Phase 2B: Bilingual content API** | The implementation scope from ARCHITECTURE §14 Phase 2: six read features, placeholder AZ+EN content in `R__content_*.sql`, fallback, caching headers, translation-completeness test | Next, after approval |
| Phase 3 onwards | Unchanged (Contact API → design system → sections → quality → CI/CD) | Not started |

**How UX feeds the API.** [INFORMATION-ARCHITECTURE.md §6](INFORMATION-ARCHITECTURE.md#6-section--api-mapping) maps every visible field to an API field in [API.md](API.md). Phase 2A found no field that the approved schema lacks, so Phase 2B needs no schema change.

## 6. Success criteria for V1

These are measurable without analytics, which are not in the approved architecture.

| Goal | Measure | Target |
|---|---|---|
| Content completeness | Every published item has AZ and EN text (CI test, Phase 2B) | 100%; the build fails otherwise |
| Reliable contact | Messages lost when SMTP is down (Phase 3 tests) | 0 |
| Contact usage | Rows in `contact_message` per month (database query by the team) | Baseline set after launch |
| Quality | Lighthouse on mobile: performance, accessibility, best practices, SEO | ≥ 95 each (Phase 6) |
| Accessibility | Automated axe violations | 0 (Phase 6) |
| Language parity | UI message keys present in both `az.json` and `en.json` (build check) | 100% |
| Freshness | Time from merged content PR to visible on site | ≤ cache window (~1 hour) after deploy |

## 7. Product decisions taken in this phase

These are UX-level decisions within the approved architecture. None of them changes the stack, the schema or the API.

1. **Navigation shows a subset of sections.** Ten links don't fit a desktop header legibly. The header shows the most important sections and a Contact button; the mobile menu and the footer list all ten. Details: INFORMATION-ARCHITECTURE §3.
2. **Empty sections stay visible with an honest empty state** instead of disappearing, so anchors and navigation never break. For example, Partners with no entries shows "Interested in partnering? Contact us". Details: INFORMATION-ARCHITECTURE §7.
3. **"Joining" in V1 means getting in touch.** The site doesn't simulate membership or registration. Calls to action lead to the contact form, with a suggested subject, or to an activity's `external_url`.
4. **Upcoming activities (Could).** An `ACTIVITY` with a future `occurred_on` is labelled "Upcoming". If it has an `external_url` (e.g. DevTech's own external registration page), the card links there. No registration happens on this site. This uses existing fields only and needs confirmation (open question 2).
5. **Track details expand in place.** A learning track card expands to show the full description and skills, which keeps the single-page flow. Projects and stories use dialogs, as approved.
6. **No invented figures.** Hero and About statistics (e.g. member count) appear only if DevTech supplies real numbers. Otherwise the layout works without them.

## 8. Constraints honoured

- Java + Spring Boot + PostgreSQL backend; Next.js + TypeScript + Tailwind frontend: unchanged.
- Single page; no routes per section; dialogs for details: unchanged.
- No authentication, accounts, admin panel or CMS: unchanged.
- ARCHITECTURE.md: not modified.

## 9. Future development (V2 backlog)

These are **not approved and not part of V1.** They are recorded so the ideas from the Phase 2 request aren't lost. Each would need its own product decision and an architecture revision, typically including authentication (e.g. Spring Security), new tables, new routes and possibly a move away from the single-page structure.

| Candidate | Depends on | Notes |
|---|---|---|
| Accounts and login | Authentication, password or social login, GDPR-style data handling | Prerequisite for every role below |
| Roles: Registered Student, Community Member, Mentor, Administrator | Accounts; permission model | V1 represents mentors and members as content only |
| Admin panel for content | Accounts with an Administrator role; content-editing UI; audit log | Would replace the developer-managed Flyway content workflow |
| In-site event registration | Accounts or verified contact details; capacity; reminders; event tables | V1 links to external registration via `external_url` |
| Contact message inbox in the app | Administrator role | V1 delivers messages by email only |
| Member profiles and self-service updates | Accounts; moderation | |
| Newsletter or announcements | Email consent management | |
| Privacy-friendly analytics | Consent and cookie policy decision | Would enable traffic-based success metrics |
| Dedicated pages per project or story (deep links) | Leaving the single-page constraint | Better SEO per item |

## 10. Open questions

1. **Real content and figures:** who supplies the AZ/EN copy for Hero and About, and are there verified numbers (members, events, years active) to show?
2. **Upcoming activities:** should the "Upcoming" behaviour (§7.4) be used? If yes, which external registration tool does DevTech use?
3. **Official channels:** which social or community links (e.g. Instagram, LinkedIn, Telegram, GitHub) should the footer show? Only real, DevTech-owned URLs will be used.
4. **Section empty states:** is the proposed wording direction for empty sections acceptable (INFORMATION-ARCHITECTURE §7)?
