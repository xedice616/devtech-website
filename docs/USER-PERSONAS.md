# DevTech Website — User Personas (V1)

> Status: **Phase 2 deliverable — for review** (2026-12-05).
> These personas are **working assumptions** derived from DevTech's purpose as a student technology community.
> No user research has been done yet. Validate them with real members, mentors and partners, and update this file.
> Names are illustrative archetypes, not real people.

## How personas are used

Each persona maps to a V1 audience in [PRODUCT-STRATEGY.md §2](PRODUCT-STRATEGY.md#2-target-audiences), to the sections they rely on, and to the journeys in [USER-JOURNEYS.md](USER-JOURNEYS.md). All of them are **Visitors** in V1: there are no accounts. The exception is the content maintainer, who works through the repository.

| # | Persona | Audience | Primary language | Main device | Key journeys |
|---|---|---|---|---|---|
| P1 | Curious first-year student | Primary | AZ | Mobile | J1, J2, J3 |
| P2 | Active community member | Primary | AZ (EN comfortable) | Mobile + laptop | J3, J5 |
| P3 | Industry professional / potential mentor | Secondary | AZ or EN | Laptop | J2, J5, J3 |
| P4 | Company / partner representative | Secondary | AZ or EN | Laptop | J2, J3 |
| P5 | International visitor | Secondary | EN | Laptop or mobile | J1, J2 |
| P6 | Content maintainer (DevTech team) | Internal | AZ/EN | Laptop | J6 |

---

## P1 — Curious first-year student

**Context.** Has just started university, is interested in IT but unsure where to begin, and heard about DevTech from a friend or a social post. Usually opens the link on a phone, between classes.

**Goals**
- Understand quickly what DevTech is and whether it's for beginners.
- Find out which technology fields exist and what each one involves.
- Find out how to take part.

**Frustrations**
- Jargon-heavy pages that assume prior knowledge.
- Not knowing whether they're "good enough" to join.
- Slow pages on mobile data.

**What V1 gives them**
- Hero and About in plain Azerbaijani.
- **Find Your Path** tracks with difficulty level, skills and technologies.
- Member stories from people like them.
- FAQ ("Do I need experience?").
- The contact form with a suggested subject.

**Design implications**
- Mobile-first layouts and fast first load.
- Difficulty labels in words, not just icons.
- A low-pressure call to action ("Ask us anything").

## P2 — Active community member

**Context.** Has taken part in workshops or a hackathon, and has maybe built a project with the community. Shares the site with classmates and on their CV or LinkedIn.

**Goals**
- See their project, event or story represented accurately.
- Send others a link to a specific part of the site.
- Point friends to Find Your Path.

**Frustrations**
- Outdated content.
- Links that always land on the top of the page.

**What V1 gives them**
- Projects and Stories (activities and member stories).
- Section anchors such as `/az#projects` that can be shared.
- The language switcher keeps the section when switching.

**Design implications**
- Stable section anchors.
- Project and story details readable in a dialog.
- Clear credit to the people involved.

## P3 — Industry professional / potential mentor or speaker

**Context.** A software engineer or team lead who has been asked to give a talk or mentor. Checks the site on a laptop before agreeing.

**Goals**
- Judge whether DevTech is organised and active.
- See who the team and current mentors are.
- Get in touch quickly.

**Frustrations**
- Communities with no visible track record.
- No clear contact point.

**What V1 gives them**
- Team, Mentors & Speakers, Projects, Activities and Partners as evidence.
- The contact form, with its "Mentoring / speaking" subject suggestion.

**Design implications**
- Credible, uncluttered presentation.
- Organisation and role shown on person cards.
- Contact always reachable from the header.

## P4 — Company or partner representative

**Context.** Works in HR, employer branding or developer relations, and is evaluating a sponsorship, collaboration or hiring partnership.

**Goals**
- Assess reach, activity and existing partners.
- Find the right way to propose a collaboration.

**Frustrations**
- Unclear audience.
- Not knowing whom to contact.

**What V1 gives them**
- Partners section (tiers, logos, links).
- Community activities and projects.
- The contact form, with its "Partnership" subject suggestion.
- Full English version.

**Design implications**
- Partner logos shown respectfully and consistently.
- An empty state that invites partnership if there are no partners yet.

## P5 — International visitor

**Context.** A foreign speaker, exchange student or international partner who doesn't read Azerbaijani.

**Goals**
- Read everything in English.
- Understand the community without missing content.

**Frustrations**
- Half-translated sites.
- Language switches that reset the page.

**What V1 gives them**
- `/en` with complete translations: a CI test blocks missing translations.
- The switcher preserves the section.
- Correct `lang` attributes for screen readers.

**Design implications**
- Visible language switcher on every screen size.
- Layouts that tolerate longer English or Azerbaijani strings.

## P6 — Content maintainer (DevTech team)

**Context.** A team member with basic developer skills and repository access. Updates the site after events, or when the team, mentors or partners change.

**Goals**
- Add or update content in both languages safely.
- See the change before it goes live.

**Frustrations**
- Fear of breaking the site.
- Forgetting the second language.

**What V1 gives them**
- One SQL file per content area.
- A step-by-step [CONTENT-GUIDE.md](CONTENT-GUIDE.md).
- Local preview with Docker Compose.
- A CI check that fails on a missing translation.
- Review through pull requests.

**Design implications**
- Content fields map one-to-one to what the UI shows ([INFORMATION-ARCHITECTURE.md §6](INFORMATION-ARCHITECTURE.md#6-section--api-mapping)).
- Constraints catch mistakes early (slug format, required fields).

---

## Out of scope for V1

Personas that need accounts are V2 candidates only ([PRODUCT-STRATEGY.md §9](PRODUCT-STRATEGY.md#9-future-development-v2-backlog)):
- A *registered student* tracking their own progress.
- A *mentor* editing their own profile.
- An *administrator* using an in-app panel.
