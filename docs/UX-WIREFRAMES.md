# DevTech Website — UX Wireframes & Responsive Strategy (V1)

> Status: **Phase 2 deliverable — for review** (2026-12-05).
> These are **low-fidelity structural wireframes**. They show layout, hierarchy, content and states only.
> Colours, typography, imagery, spacing values and motion are decided in Phase 4 (design system).
> Every field shown exists in the approved API ([INFORMATION-ARCHITECTURE.md §6](INFORMATION-ARCHITECTURE.md#6-section--api-mapping)).

**Legend**

```
[ Button ]   primary action         ( Link )    secondary/text link
[img]        image/logo slot        {field}     API field
<chip>       tag/label              ▾ / ▴       expand / collapse
≡            menu button            ✕           close
AZ|EN        language switcher      ···         repeated items
```

Approximate viewport widths: desktop 1280 · tablet 768 · mobile 375.

---

## 1. Page skeleton

```
DESKTOP                                            MOBILE
┌──────────────────────────────────────────────┐   ┌──────────────────┐
│ HEADER (sticky)                              │   │ HEADER (sticky)  │
├──────────────────────────────────────────────┤   ├──────────────────┤
│ #home      Hero                              │   │ #home            │
│ #about     About                             │   │ #about           │
│ #paths     Find Your Path                    │   │ #paths           │
│ #team      Team                              │   │ #team            │
│ #mentors   Mentors & Speakers                │   │ #mentors         │
│ #projects  Projects                          │   │ #projects        │
│ #stories   Stories                           │   │ #stories         │
│ #partners  Partners                          │   │ #partners        │
│ #faq       FAQ                               │   │ #faq             │
│ #contact   Contact                           │   │ #contact         │
├──────────────────────────────────────────────┤   ├──────────────────┤
│ FOOTER                                       │   │ FOOTER           │
└──────────────────────────────────────────────┘   └──────────────────┘
```

Every section: `eyebrow → h2 heading → optional intro → content → optional CTA` (INFORMATION-ARCHITECTURE §5).

## 2. Header and navigation

```
DESKTOP (≥1024)
┌────────────────────────────────────────────────────────────────────────────┐
│ [logo]   About  Paths  Team  Mentors  Projects  Stories  FAQ   AZ|EN [Contact]│
│                        ─────                                                 │
│                        (active section underline)                            │
└────────────────────────────────────────────────────────────────────────────┘

TABLET / MOBILE (<1024)
┌────────────────────────────────┐        MENU OPEN (full screen)
│ [logo]              AZ|EN   ≡  │        ┌────────────────────────────────┐
└────────────────────────────────┘        │ [logo]                       ✕ │
                                          │                                │
                                          │  Home                          │
                                          │  About                         │
                                          │  Find Your Path                │
                                          │  Team                          │
                                          │  Mentors & Speakers            │
                                          │  Projects                      │
                                          │  Stories                       │
                                          │  Partners                      │
                                          │  FAQ                           │
                                          │  Contact                       │
                                          │                                │
                                          │  [ Contact us ]       AZ | EN  │
                                          └────────────────────────────────┘
```

- A skip link ("Skip to content") is the first focusable element, visible on focus.
- The switcher stays visible on mobile without opening the menu (P5).

## 3. Hero (#home)

```
DESKTOP                                                    MOBILE
┌──────────────────────────────────────────────────────┐   ┌──────────────────────┐
│                                                      │   │ <eyebrow>            │
│  <eyebrow: community tagline>                        │   │ H1 value statement   │
│  H1  One-sentence value statement                    │   │ (2–3 lines)          │
│      (max ~2 lines)                                  │   │                      │
│  Supporting sentence                    [ brand /    │   │ Supporting sentence  │
│                                           visual     │   │                      │
│  [ Find your path ]  ( Contact us )       slot ]     │   │ [ Find your path ]   │
│                                                      │   │ ( Contact us )       │
│  ┌──────┐ ┌──────┐ ┌──────┐  ← optional, only with  │   │                      │
│  │figure│ │figure│ │figure│    verified real figures │   │ [visual slot]        │
│  └──────┘ └──────┘ └──────┘                          │   │ (below, smaller)     │
└──────────────────────────────────────────────────────┘   └──────────────────────┘
```

- The visual slot uses only official brand assets or real community photos. The visual direction is decided in Phase 4.
- The figure row is hidden entirely if no verified numbers are supplied (PRODUCT-STRATEGY §7.6).

## 4. About (#about)

```
DESKTOP                                                    MOBILE
┌──────────────────────────────────────────────────────┐   ┌──────────────────────┐
│ <eyebrow>                                            │   │ <eyebrow>            │
│ H2 About DevTech                                     │   │ H2                   │
│ ┌───────────────────────┐ ┌────────────────────────┐ │   │ Mission paragraph    │
│ │ Mission paragraph     │ │ ■ What we do (point 1) │ │   │ ■ point 1            │
│ │ (2–3 short paras)     │ │ ■ point 2              │ │   │ ■ point 2            │
│ │                       │ │ ■ point 3              │ │   │ ■ point 3            │
│ └───────────────────────┘ └────────────────────────┘ │   │ ( Meet the team → )  │
│ ( Meet the team → )                                  │   └──────────────────────┘
└──────────────────────────────────────────────────────┘
```

Static UI copy, supplied by DevTech in AZ and EN.

## 5. Find Your Path (#paths)

```
DESKTOP — 3 columns                                        MOBILE — 1 column
┌──────────────────────────────────────────────────────┐   ┌──────────────────────┐
│ <eyebrow>  H2 Find your path   Intro sentence        │   │ H2 Find your path    │
│ ┌────────────────┐ ┌────────────────┐ ┌────────────┐ │   │ ┌──────────────────┐ │
│ │[icon {iconKey}]│ │[icon]          │ │[icon]      │ │   │ │[icon] {title}    │ │
│ │{title}         │ │{title}         │ │{title}     │ │   │ │<{level}>         │ │
│ │<{level}>       │ │<{level}>       │ │<{level}>   │ │   │ │{shortDescription}│ │
│ │{shortDescr.}   │ │{shortDescr.}   │ │{shortDescr}│ │   │ │<tech><tech>      │ │
│ │<tech><tech>    │ │<tech><tech>    │ │<tech>      │ │   │ │( Learn more ▾ )  │ │
│ │( Learn more ▾ )│ │( Learn more ▾ )│ │( Learn ▾ ) │ │   │ └──────────────────┘ │
│ └────────────────┘ └────────────────┘ └────────────┘ │   │  ···                 │
│  ···                                                 │   └──────────────────────┘
└──────────────────────────────────────────────────────┘

EXPANDED CARD (in place; spans full row on desktop)
┌──────────────────────────────────────────────────────┐
│ [icon] {title}   <{level}>                ( Close ▴ )│
│ {description}                                        │
│ Skills you'll learn:  • {skills[0]} • {skills[1]} ···│
│ Technologies:  <tech> <tech> <tech>                  │
│ ( Questions about this track? → #contact )           │
└──────────────────────────────────────────────────────┘
```

- The level appears as a text label (e.g. "Beginner"), not colour alone.
- Only one card is expanded at a time. The expand control uses `aria-expanded`.

## 6. Team (#team) and Mentors & Speakers (#mentors)

Both sections use the same person card. The Mentors section adds a role badge and the organisation.

```
DESKTOP — 4 columns                                        MOBILE — 2 columns (≥360)
┌──────────────────────────────────────────────────────┐   ┌──────────────────────┐
│ <eyebrow>  H2 Team                                   │   │ H2 Team              │
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │   │ ┌────────┐┌────────┐ │
│ │ [photo]  │ │ [photo]  │ │ [ AB ]   │ │ [photo]  │  │   │ │[photo] ││[photo] │ │
│ │{fullName}│ │{fullName}│ │initials  │ │{fullName}│  │   │ │{name}  ││{name}  │ │
│ │{roleTitle}│ │{roleTitle}│ │fallback │ │{roleTitle}│  │   │ │{role}  ││{role}  │ │
│ │ in gh web│ │ in       │ │          │ │ gh       │  │   │ │ in gh  ││ in     │ │
│ │( Bio ▾ ) │ │          │ │( Bio ▾ ) │ │          │  │   │ └────────┘└────────┘ │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘  │   │  ···                 │
└──────────────────────────────────────────────────────┘   └──────────────────────┘

MENTORS & SPEAKERS CARD (difference only)
┌──────────────┐
│ [photo]      │
│ <Mentor>     │  ← {category} badge (Mentor / Speaker)
│ {fullName}   │
│ {roleTitle}  │
│ {organization}│
│ in gh web    │
└──────────────┘
Section CTA: ( Want to mentor or speak? → #contact, subject pre-filled )
```

- Link icons are shown only when the URL exists. Each has an accessible name such as "Ada Lovelace on LinkedIn" and opens in a new tab.

## 7. Projects (#projects) and the project dialog

```
DESKTOP — 3 columns                                        MOBILE — 1 column
┌──────────────────────────────────────────────────────┐   ┌──────────────────────┐
│ <eyebrow>  H2 Projects                               │   │ H2 Projects          │
│ ┌────────────────┐ ┌────────────────┐ ┌────────────┐ │   │ ┌──────────────────┐ │
│ │[cover image]   │ │[cover image]   │ │[cover]     │ │   │ │[cover image]     │ │
│ │<{status}>{year}│ │<{status}>      │ │<{status}>  │ │   │ │<{status}> {year} │ │
│ │{title}         │ │{title}         │ │{title}     │ │   │ │{title}           │ │
│ │{summary}       │ │{summary}       │ │{summary}   │ │   │ │{summary}         │ │
│ │<tech><tech>+2  │ │<tech>          │ │<tech><tech>│ │   │ │<tech><tech> +2   │ │
│ │[ View details ]│ │[ View details ]│ │[ Details ] │ │   │ │[ View details ]  │ │
│ └────────────────┘ └────────────────┘ └────────────┘ │   │ └──────────────────┘ │
└──────────────────────────────────────────────────────┘   └──────────────────────┘

PROJECT DIALOG (desktop: centred, max ~720px; mobile: full screen)
┌──────────────────────────────────────────────┐
│ {title}                                    ✕ │
│ <{status}>  {year}                           │
│ [cover image]                                │
│ {description}                                │
│ Tech stack: <tech> <tech> <tech> <tech>      │
│ ( Source code ↗ {repoUrl} )  ( Live ↗ {liveUrl} ) │
└──────────────────────────────────────────────┘
```

- Native `<dialog>`: focus moves into it, `Esc` closes it and focus returns to the trigger. The background is inert.

## 8. Stories (#stories) and the story dialog

```
DESKTOP
┌──────────────────────────────────────────────────────────────────┐
│ <eyebrow>  H2 Stories                                            │
│ ┌─────────────────────────┬──────────────────┐  ← tabs (role=tablist)
│ │ Community Activities ●  │  Member Stories  │                   │
│ └─────────────────────────┴──────────────────┘                   │
│                                                                  │
│ ACTIVITIES TAB — 3 columns                                       │
│ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐   │
│ │[cover image]     │ │[cover image]     │ │[cover image]     │   │
│ │<Upcoming>        │ │<{activityType}>  │ │<{activityType}>  │   │
│ │<{activityType}>  │ │{title}           │ │{title}           │   │
│ │{title}           │ │{occurredOn} ·    │ │{occurredOn} ·    │   │
│ │{occurredOn} ·    │ │{location}        │ │{location}        │   │
│ │{location}        │ │{summary}         │ │{summary}         │   │
│ │{summary}         │ │[ Read more ]     │ │[ Read more ]     │   │
│ │[ Read more ]     │ └──────────────────┘ └──────────────────┘   │
│ └──────────────────┘                                             │
│                                                                  │
│ MEMBER STORIES TAB — 2 columns, quote-led                        │
│ ┌──────────────────────────────┐ ┌──────────────────────────────┐│
│ │ [subject photo] {subjectName}│ │ [photo] {subjectName}        ││
│ │                 {subjectRole}│ │         {subjectRole}        ││
│ │ {title}                      │ │ {title}                      ││
│ │ {summary}                    │ │ {summary}                    ││
│ │ [ Read the story ]           │ │ [ Read the story ]           ││
│ └──────────────────────────────┘ └──────────────────────────────┘│
└──────────────────────────────────────────────────────────────────┘

MOBILE: tabs become a 2-segment control at full width; cards in 1 column.

STORY DIALOG
┌──────────────────────────────────────────────┐
│ {title}                                    ✕ │
│ Activity: <{activityType}> {occurredOn} · {location}
│   — or —                                     │
│ Member:   [photo] {subjectName}, {subjectRole}│
│ [cover image]                                │
│ {body}                                       │
│ ( Details / register ↗ {externalUrl} )  ← only if present
│ ( Ask about this event → #contact )     ← activity without externalUrl
└──────────────────────────────────────────────┘
```

- The "Upcoming" label appears only when `occurredOn` is in the future (pending confirmation: PRODUCT-STRATEGY §10 Q2).
- Each tab has its own empty state ("No stories in this category yet").

## 9. Partners (#partners)

```
DESKTOP                                                    MOBILE
┌──────────────────────────────────────────────────────┐   ┌──────────────────────┐
│ <eyebrow>  H2 Partners                               │   │ H2 Partners          │
│ Strategic partners                                   │   │ Strategic partners   │
│ ┌────────────┐ ┌────────────┐                        │   │ ┌────────┐┌────────┐ │
│ │ [logo L]   │ │ [logo L]   │   ← larger tiles       │   │ │[logo]  ││[logo]  │ │
│ └────────────┘ └────────────┘                        │   │ └────────┘└────────┘ │
│ Partners                                             │   │ Partners             │
│ [logo] [logo] [logo] [logo]                          │   │ [logo][logo][logo]   │
│ Supporters                                           │   │ Supporters           │
│ [logo] [logo] [logo] [logo] [logo]                   │   │ [logo][logo][logo]   │
│                                                      │   │                      │
│ ( Become a partner → #contact )                      │   │ ( Become a partner ) │
└──────────────────────────────────────────────────────┘   └──────────────────────┘

EMPTY STATE:  "Interested in partnering with DevTech?"  [ Contact us ]
```

- A tier with no partners is not shown. If there are no partners at all, the empty state replaces the tiers;
  the section itself always stays, so `#partners` keeps working.
- Logos link to `{websiteUrl}` (external, new tab); `alt` = `{name}`.

## 10. FAQ (#faq)

```
DESKTOP — narrow centred column (~720px)                   MOBILE — full width
┌──────────────────────────────────────────┐               ┌──────────────────────┐
│ <eyebrow>  H2 Frequently asked questions │               │ H2 FAQ               │
│ ┌──────────────────────────────────────┐ │               │ {question}         ▾ │
│ │ {question}                         ▴ │ │               │──────────────────────│
│ │ {answer}                             │ │               │ {question}         ▾ │
│ ├──────────────────────────────────────┤ │               │──────────────────────│
│ │ {question}                         ▾ │ │               │  ···                 │
│ ├──────────────────────────────────────┤ │               │ ( Didn't find your   │
│ │ {question}                         ▾ │ │               │   answer? )          │
│ └──────────────────────────────────────┘ │               └──────────────────────┘
│ ( Didn't find your answer? → #contact )  │
└──────────────────────────────────────────┘
```

- Accordion triggers are buttons with `aria-expanded`. Several panels may be open at once.

## 11. Contact (#contact) and form states

```
DESKTOP — 2 columns                                        MOBILE — stacked
┌──────────────────────────────────────────────────────┐   ┌──────────────────────┐
│ <eyebrow>  H2 Get in touch                           │   │ H2 Get in touch      │
│ ┌─────────────────────┐ ┌──────────────────────────┐ │   │ Intro text           │
│ │ Intro: who should   │ │ Full name *              │ │   │ Full name *          │
│ │ write and what      │ │ [_______________________]│ │   │ [__________________] │
│ │ happens next        │ │ Email *                  │ │   │ Email *              │
│ │ ("We reply by       │ │ [_______________________]│ │   │ [__________________] │
│ │  email")            │ │ Subject *                │ │   │ Subject *            │
│ │                     │ │ [_______________________]│ │   │ [__________________] │
│ │                     │ │ Message *                │ │   │ Message *            │
│ │                     │ │ [                       ]│ │   │ [                  ] │
│ │                     │ │ [                       ]│ │   │ [                  ] │
│ │                     │ │ 0 / 5000                 │ │   │ 0 / 5000             │
│ │                     │ │ [ Send message ]         │ │   │ [ Send message ]     │
│ └─────────────────────┘ └──────────────────────────┘ │   │ (full-width button)  │
└──────────────────────────────────────────────────────┘   └──────────────────────┘
(hidden honeypot field "website": not focusable, not announced)
```

| State | What the visitor sees |
|---|---|
| Idle | Empty form; labels always visible (not placeholder-only); required marked |
| Client validation | On blur or submit: message under the field (e.g. "Please enter a valid email"); `aria-invalid`, `aria-describedby` |
| Submitting | Button shows "Sending…", disabled; fields read-only |
| Success (`202`) | The form is replaced by a confirmation panel: "Thank you! Your message has been received. We'll reply by email." plus ( Send another message ) |
| Server validation (`400`) | Field messages mapped from codes (e.g. `email.invalid`); focus on the first invalid field |
| Rate limited (`429`) | Banner: "Too many messages. Please try again later."; input preserved |
| Error (5xx / network) | Banner: "Something went wrong. Please try again."; input preserved |

Status messages are announced through a polite live region.

## 12. Footer

```
DESKTOP                                                         MOBILE (stacked)
┌──────────────────────────────────────────────────────────────┐ ┌──────────────────┐
│ [logo]                 Sections            Contact            │ │ [logo]           │
│ One-sentence           About   Projects    ( Write to us )   │ │ description      │
│ description            Paths   Stories                       │ │ Sections (2 col) │
│                        Team    Partners    Channels*         │ │ Contact          │
│                        Mentors FAQ         [in] [gh] ···     │ │ Channels*        │
│──────────────────────────────────────────────────────────────│ │──────────────────│
│ © {year} DevTech                                     AZ | EN  │ │ © DevTech  AZ|EN │
└──────────────────────────────────────────────────────────────┘ └──────────────────┘
* only official links supplied by DevTech (PRODUCT-STRATEGY §10 Q3)
```

## 13. 404 page

```
┌──────────────────────────────────────┐
│ [logo]                       AZ|EN   │
│                                      │
│ H1 Page not found                    │
│ The page you're looking for doesn't  │
│ exist.                               │
│ [ Back to home ]  → /{locale}        │
└──────────────────────────────────────┘
```

---

## 14. Responsive strategy

### 14.1 Breakpoints

These match Tailwind's defaults, so there's no custom configuration to maintain.

| Range | Name | Tailwind | Layout intent |
|---|---|---|---|
| 360–639 px | Mobile | base | 1 column (people: 2), stacked sections, menu button |
| 640–767 px | Large mobile | `sm` | 2 columns where cards are small |
| 768–1023 px | Tablet | `md` | 2 columns; still menu button |
| 1024–1279 px | Desktop | `lg` | Full header nav; 3 columns |
| ≥ 1280 px | Wide | `xl` | 3–4 columns; content max width ~1200 px, centred |

The minimum supported width is **360 px**. 320 px must stay usable (no horizontal scroll), but isn't optimised.

### 14.2 Component behaviour by breakpoint

| Component | Mobile | Tablet | Desktop |
|---|---|---|---|
| Header | Logo + switcher + ≡ | Logo + switcher + ≡ | Logo + 7 links + switcher + Contact button |
| Hero | Text first, visual below, stacked CTAs (full width) | Text + smaller visual side by side | Two-column, CTAs inline |
| About | Stacked | Stacked | Two columns |
| Track cards | 1 col; expand in place | 2 col; expanded spans 2 | 3 col; expanded spans row |
| Person cards | 2 col (compact) | 3 col | 4 col |
| Project cards | 1 col | 2 col | 3 col |
| Stories | Segmented tabs, 1 col | Tabs, 2 col | Tabs, 3 col (activities) / 2 col (member stories) |
| Partner logos | 2–3 per row | 4 per row | 4–6 per row by tier |
| FAQ | Full width | ~640 px column | ~720 px column |
| Contact | Stacked, full-width button | Stacked, wider form | Intro + form, two columns |
| Dialogs | Full screen | Centred, ~90% width | Centred, max ~720 px |
| Footer | Stacked | 2 columns | 3 columns |

### 14.3 Cross-device rules

- **Touch targets** ≥ 44×44 px; at least 8 px between adjacent targets.
- **Hover is never required.** Every hover affordance has a visible focus or tap equivalent.
- **Text length.** Layouts tolerate the longer of AZ and EN; no fixed-height text boxes; headings may wrap.
- **Images.** Responsive sizes through `next/image`; lazy below the fold; fixed aspect ratios (covers 16:9, people 1:1, logos contained) to prevent layout shift.
- **Sticky header** stays compact on mobile (≤ 64 px), and anchor offsets account for its height.
- **Reduced motion.** No scroll animations or smooth scrolling under `prefers-reduced-motion`.
- **Orientation.** Landscape on phones must not hide content behind the sticky header.
- **Performance budget** (checked in Phase 6): mobile Lighthouse ≥ 95; no layout shift from late images or fonts.

### 14.4 Accessibility baseline (all breakpoints)

- Landmarks: `header`, `nav`, `main`, `footer`; one `h1`; logical heading order.
- Keyboard: every interactive element is reachable and operable; visible focus; dialogs and the mobile menu trap focus and restore it on close.
- Language: `<html lang>` follows the URL; fallback content carries its own `lang`.
- Colour is never the only carrier of meaning (levels, statuses and badges have text).
- Target: WCAG 2.1 AA (verified in Phase 6).
