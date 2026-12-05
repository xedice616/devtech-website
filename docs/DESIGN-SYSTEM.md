# DevTech Website — Design System

> Status: **implemented** (Phase 3 as requested on 2026-12-05 — roadmap "Phase 4 · Frontend foundation & design
> system", brought forward; see ARCHITECTURE §18). Live preview: `/az/styleguide` and `/en/styleguide`.

The design language is **quiet, editorial and brand-led**: the deep forest green of the official logo frames the
page (header, hero, footer), warm cream surfaces carry the content, and the mint of the "Tech" wordmark is the only
accent — used sparingly, on dark surfaces. Typography pairs a soft, high-contrast serif for headings with a clean
grotesk for text. No gradients-for-the-sake-of-it, no glassmorphism, no stock imagery.

Source files:

| What | Where |
|---|---|
| Tokens (single source of truth) | `frontend/src/styles/tokens.css` |
| Global base styles | `frontend/src/app/globals.css` |
| Fonts | `frontend/src/app/fonts.ts` |
| UI primitives | `frontend/src/components/ui/` |
| Layout components | `frontend/src/components/layout/` |
| Section order, anchors, nav placement | `frontend/src/config/sections.ts` |
| UI text (AZ/EN) | `frontend/messages/az.json`, `frontend/messages/en.json` |

---

## 1. Brand

- The **official logo** (`public/brand/devtech-logo.jpeg`) is used unmodified through `<Logo>`. Its near-black
  background is part of the artwork, so it is placed only on the **dark brand surface**, whose colour
  (`forest-950 #05120c`) matches the logo background. A circular CSS crop follows the logo's own ring; the file is
  never edited, recoloured, traced or redrawn (ARCHITECTURE §15).
- The logo colours were **sampled** from the file to derive the palette: background → `forest-950`, "Dev" →
  `cream-*`, "Tech" → `mint-400`.
- An official vector / transparent logo would allow use on light surfaces; until DevTech supplies one, light
  surfaces carry no logo.

## 2. Colour tokens

Two layers. **Components use only layer 2.**

### Layer 1 — palette (`@theme`)

Tailwind's default palette is removed (`--color-*: initial`), so only DevTech colours can be used.

| Ramp | Tokens | Role |
|---|---|---|
| `forest` | 50 – 950 | Primary brand green; 950 = logo background |
| `mint` | 300, 400, 500 | Accent from the "Tech" wordmark — **dark surfaces only** (too light on cream) |
| `cream` | 50 – 300, `cream-ink`, `cream-ink-muted` | Warm light surfaces; text colours on dark surfaces |
| `ink` | 200 – 900 | Warm, green-tinted neutrals for text and lines on light surfaces |
| `red` | 50, 300, 700, 950 | Errors only |

### Layer 2 — semantic roles

Defined twice: on `:root` / `.surface-light` and on `.surface-dark`. Adding `surface-dark` to any element switches
everything inside it to the dark brand surface — no per-component dark variants.

| Utility (example) | Role | Light | Dark |
|---|---|---|---|
| `bg-canvas` | Page background | cream-50 | forest-950 |
| `bg-canvas-subtle` | Alternating section background | cream-100 | forest-900 |
| `bg-surface` | Cards, dialogs, inputs | white | forest-900 |
| `bg-surface-muted` | Hover fills, segmented controls | cream-100 | forest-800 |
| `text-fg` | Primary text | ink-900 | cream-ink |
| `text-fg-muted` | Secondary text | ink-600 | cream-ink-muted |
| `text-fg-subtle` | Meta text, placeholders | ink-500 | forest-300 |
| `border-line` | Decorative dividers, card borders | ink-200 | cream 12 % |
| `border-line-strong` | Form-control borders | ink-500 | forest-400 |
| `bg-primary` / `text-on-primary` | Primary button | forest-700 / cream-50 | mint-400 / forest-950 |
| `text-accent` | Links, active nav, icons | forest-600 | mint-400 |
| `bg-accent-soft` / `text-on-accent-soft` | Brand badges, avatar initials | forest-100 / forest-700 | forest-800 / mint-300 |
| `outline-focus` | Focus indicator | forest-600 | mint-400 |
| `text-danger`, `bg-danger-soft` | Errors | red-700, red-50 | red-300, red-950 |

### Contrast (enforced)

`src/styles/tokens.test.ts` parses `tokens.css` and asserts every text/background pair on **both** surfaces:
text ≥ **4.5 : 1** (WCAG 1.4.3 AA), form-control borders and focus indicator ≥ **3 : 1** (WCAG 1.4.11). The style
guide shows the computed ratios. Lowest current values: light `fg-subtle` on cream-50 ≈ 4.9, dark `line-strong` on
forest-900 ≈ 4.7. Changing a token that breaks a pair fails the test suite.

## 3. Typography

| Family | Use | Why |
|---|---|---|
| **Fraunces** (variable, `opsz` + `SOFT` axes) | Headings, display, large numbers | Soft editorial serif; gives the "premium, not generic" character |
| **Onest** (variable) | Body, UI, labels | Neutral, very legible grotesk |

Both were chosen **after checking glyph coverage for every Azerbaijani letter** (ə Ə ğ Ğ ı İ ş Ş ç Ç ö Ö ü Ü).
Rejected: Manrope (no `Ə`), Bricolage Grotesque (no `ə`). Fonts load through `next/font/google` with the `latin` +
`latin-ext` subsets: files are downloaded **at build time** and served from this site (no runtime request to Google,
correct `unicode-range`, metric-matched fallbacks to avoid layout shift). Consequence: `next build` needs network
access to Google Fonts.

Fluid scale (360 px → 1280 px), utilities `text-*`:

| Token | Size | Line height | Tracking | Use |
|---|---|---|---|---|
| `display` | 42 → 80 px | 1.04 | −0.025em | Hero, 404 |
| `h1` | 36 → 60 px | 1.08 | −0.02em | Page title |
| `h2` | 30 → 44 px | 1.14 | −0.015em | Section headings |
| `h3` | 22 → 28 px | 1.25 | — | Card titles, dialog titles |
| `h4` | 18 px | 1.4 | — | Accordion questions, small headings (Onest 600) |
| `lead` | 17 → 20 px | 1.6 | — | Section intros |
| base | 16 px | Tailwind default | — | Body |
| `eyebrow` | 13 px | 1.3 | 0.14em, uppercase | Section eyebrows |

Headings use `text-wrap: balance` and `overflow-wrap: break-word`, so long Azerbaijani words never overflow at 320 px.

## 4. Spacing, layout, shape, depth, motion

| Token | Value | Use |
|---|---|---|
| Tailwind spacing | 4 px base (`p-4` = 16 px) | Everything inside components |
| `--spacing-section` | 72 → 128 px (fluid) | Vertical padding of every section (`py-(--spacing-section)`) |
| `--spacing-gutter` | 20 → 40 px (fluid) | Horizontal page padding |
| `--container-content` | 1200 px | Page width (UX-WIREFRAMES §14.1) |
| `--container-prose` | 720 px | FAQ, dialogs |
| `--container-narrow` | 640 px | 404, narrow forms |
| `--header-h` | 64 px (< lg), 72 px (≥ lg) | Sticky header; also `scroll-padding-top`, so anchors land below it |
| `radius-sm / md / lg / xl / 2xl / full` | 6 / 10 / 16 / 24 / 32 px / pill | Inputs `md`, cards `xl`, dialogs `2xl`, buttons and badges `full` |
| `shadow-xs / sm / md / lg` | Forest-tinted, soft | Cards `xs` (→ `md` on hover), dialogs `lg` |
| `--duration-fast / base / slow` | 150 / 250 / 450 ms | Hover, disclosure, larger transitions |
| `--ease-out-soft` | `cubic-bezier(.22,1,.36,1)` | All transitions |

Breakpoints are Tailwind's defaults (`sm` 640, `md` 768, `lg` 1024, `xl` 1280) exactly as in UX-WIREFRAMES §14.1.
Under `prefers-reduced-motion: reduce` every transition, animation and smooth scroll becomes instant.

## 5. Components

### UI primitives (`components/ui/`)

| Component | Notes |
|---|---|
| `Button` (client) + `buttonClasses()` | `primary` / `secondary` / `ghost`; `md` (44 px) / `lg` (52 px) — both meet the 44 px touch target. `loading` keeps focus, sets `aria-busy`, ignores clicks. `buttonClasses()` styles links as buttons (usable from server components). |
| `Container` | Centred column: `content` / `prose` / `narrow` |
| `Section`, `Eyebrow` | Section frame: eyebrow → h2 (or h1) → intro → content → CTA; the `<section>` is a region named by its heading; `surface` = `light` / `subtle` / `dark` |
| `Card`, `CardMedia`, `CardBody`, `CardTitle`, `CardFooter` | Fixed media ratios (16:9, 1:1, 4:3) to prevent layout shift; without an image, `CardMedia` shows a quiet brand pattern — never stock imagery. The card is not clickable as a whole; actions are real links/buttons. |
| `Badge` | `neutral` / `brand` / `outline`; always text (colour never the only signal) |
| `TextField`, `TextArea` (client) | Label, hint, error wired via `aria-describedby` + `aria-invalid`; required `*` is visual, the `required` attribute is announced; optional label; character counter (not a live region) |
| `Alert` | `info` / `success` → `role="status"`; `error` → `role="alert"` |
| `EmptyState` | Empty sections and "section unavailable" (INFORMATION-ARCHITECTURE §6) |
| `Accordion` (client) | FAQ: buttons inside headings, `aria-expanded` / `aria-controls`, several open at once, closed panels `hidden` |
| `Tabs` (client) | WAI-ARIA tabs, automatic activation, roving tabindex, ←/→/Home/End with wrap; segmented-control look, full width on mobile |
| `Dialog` (client) | Native `<dialog>` + `showModal()`: inert background, focus trap, Esc, focus return, backdrop click; full screen on mobile, centred ≤ 720 px from `sm` |
| `Avatar` | Photo, or initials (Azerbaijani-aware upper-casing) on a brand tint — never a generated face; decorative (`aria-hidden`) |
| `Icon`, `Spinner`, `VisuallyHidden` | Decorative stroke icons (always paired with text) |

### Layout (`components/layout/`)

| Component | Notes |
|---|---|
| `PageShell` | Skip link → header → `<main id="main">` → footer; on the landing page enables anchor navigation and active-section tracking |
| `SkipLink` | First focusable element, visible on focus |
| `Header` (client) | Dark brand surface, sticky. ≥ lg: logo · 7 links (short labels, `navShort.*`) with active underline · AZ\|EN · Contact button. < lg: logo · AZ\|EN · menu button |
| `MobileMenu` (client) | Full-screen modal `<dialog>`: all 10 sections, Contact button, AZ\|EN; closes on link choice, Esc or ✕, focus returns to the menu button |
| `LanguageSwitcher` (client) | Always visible; the other language is a real link with `hreflang`/`lang`; carries the current `#section` (ARCHITECTURE §5) |
| `ActiveSection` (client) | One `IntersectionObserver`; updates the active link and the URL hash via `history.replaceState` |
| `Footer` | Brand · 8 section links · contact; © year + AZ\|EN. **No social links** until DevTech supplies official ones |
| `Logo` | Official file, unmodified (see §1) |

## 6. Bilingual interface

- Routes `/az` and `/en` (next-intl, `localePrefix: "always"`); `/` redirects by `Accept-Language`, fallback `az`
  (`src/proxy.ts`).
- All UI text is in `messages/{az,en}.json` with **typed keys** (`src/global.d.ts`); a test fails if the two files
  differ in keys or ICU placeholders, or if a message is empty.
- Enum labels for every backend code (`level`, `projectStatus`, `personCategory`, `storyCategory`, `activityType`,
  `partnerTier`) and form error messages for the backend's `<field>.<reason>` codes are already in the messages, so
  the sections phase only maps API data.
- Layouts tolerate the longer of AZ/EN: no fixed-height text boxes, headings wrap, header labels have short forms.

## 7. Accessibility (WCAG 2.1 AA baseline)

- Contrast enforced on tokens (§2). One focus style everywhere: 2 px `--focus` outline, 3 px offset.
- Landmarks: `header`, `nav` (each named: main, mobile, footer, language), `main`, `footer`; one `h1` per page.
- Keyboard: every control reachable; dialogs and the mobile menu trap focus and restore it.
- Touch targets ≥ 44 × 44 px (buttons, nav links, switcher, menu, accordion, tabs).
- `<html lang>` follows the URL; language links carry `lang` + `hreflang`.
- Tests run **axe-core** (WCAG 2.0/2.1 A + AA rules) on primitives, forms, accordion, tabs, open dialog, header
  and footer. Colour contrast is excluded in jsdom (no CSS engine) and covered by the token tests instead. A
  full in-browser audit (axe + Lighthouse) is Phase 6.

## 8. Style guide page

`/{locale}/styleguide` shows the brand surfaces, palette (read live from `tokens.css`), contrast table, type scale,
spacing/radii/shadows, buttons on light and dark, badges, cards, form states (with a demo submit — nothing is sent),
alerts and empty states, accordion and tabs, dialog and avatars. All demo text is labelled as a sample.
It is **not linked** from the site, has `robots: noindex, nofollow`, and will be kept out of the sitemap.
Whether it stays reachable in production is decided in Phase 7.

## 9. Rules for contributors

1. Use semantic utilities (`bg-canvas`, `text-fg-muted`, `bg-primary`…), never palette colours, inside components.
   Palette colours are for the token file and rare brand moments.
2. Put a block on the dark brand surface with `surface-dark`; never hand-pick dark colours.
3. Tailwind only generates classes it can find **verbatim** — never build class names with template strings.
4. When a component's own classes set `display` (e.g. buttons are `inline-flex`), control visibility on a wrapper
   element; `hidden` on the same element loses to `inline-flex`.
5. New UI text goes into **both** message files.
6. No invented content: images, people, numbers and links come from the API or from DevTech.
