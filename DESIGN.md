---
version: alpha
name: "psikotest-design-analysis"
description: "Calm, trustworthy psychological assessment platform with violet-blue premium accents — sparse, typographic, and psychometric-integrity-first."

colors:
  primary: "#6d28d9"
  on-primary: "#ffffff"
  primary-hover: "#5b21b6"
  canvas: "#f8f7ff"
  surface-1: "#ffffff"
  surface-2: "#f5f3ff"
  ink: "#1e1b4b"
  ink-muted: "#64748b"
  ink-subtle: "#94a3b8"
  hairline: "#ede9fe"
  semantic-success: "#059669"
  semantic-warning: "#d97706"
  semantic-error: "#dc2626"

typography:
  display-xl:
    fontFamily: "Geist"
    fontSize: 52px
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: -2.0px
  display-lg:
    fontFamily: "Geist"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -1.2px
  headline:
    fontFamily: "Geist"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: -0.6px
  body:
    fontFamily: "Geist"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: -0.05px
  body-sm:
    fontFamily: "Geist"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0px
  caption:
    fontFamily: "Geist"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.6px
  button:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0px
  mono:
    fontFamily: "Geist Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.5

rounded:
  xs: 4px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  xxl: 24px
  pill: 9999px
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  section: 96px

components:
  button-primary:
    backgroundColor: "linear-gradient(to right, #6d28d9, #2563eb)"
    textColor: "#ffffff"
    typography: "{typography.button}"
    rounded: "{rounded.lg}"
    padding: 12px 28px
    shadow: "0 4px 14px rgba(109,40,217,0.25)"
  button-secondary:
    backgroundColor: "#ffffff"
    textColor: "#6d28d9"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: 12px 24px
    border: "1px solid #ede9fe"
  card:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: 24px
    border: "1px solid {colors.hairline}"
  card-elevated:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.xxl}"
    padding: 28px
    shadow: "0 20px 40px rgba(109,40,217,0.08)"
  text-input:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: 12px 16px
    border: "1px solid {colors.hairline}"
  badge:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: 4px 10px
  navbar:
    backgroundColor: "rgba(255,255,255,0.8)"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    height: 68px
    blur: "16px"
  footer:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.ink-subtle}"
    typography: "{typography.caption}"
    padding: 40px 24px
---

## Overview

Psikotest uses a **light, calm, and clinically-trustworthy** theme with a premium violet-blue accent system. The atmosphere is sparse and typographic — generous whitespace, soft gradients, and restrained motion that signals psychological safety and professional credibility over gamified energy.

**Key Characteristics:**
- Light canvas (`#f8f7ff`) with violet-blue radial gradients, not dark clinical
- Typography-first hierarchy (Geist) with tight tracking and high contrast
- Sparse density: large section gaps (96px), card radius 16-24px, pill badges

## Colors

### Brand & Primary
- **Primary** (`#6d28d9`): Main CTA, active nav, superadmin sidebar top. Used as gradient `violet-600 → indigo-600`.
- **Primary Hover** (`#5b21b6`): Hover for primary buttons, deeper violet.
- **On Primary** (`#ffffff`): Text on purple/blue backgrounds.

### Surface
- **Canvas** (`#f8f7ff`): Page background with subtle `ddd6fe` + `bfdbfe` radial glows.
- **Surface 1** (`#ffffff`): Card, header, input backgrounds.
- **Surface 2** (`#f5f3ff`): Muted pills, secondary surfaces, sidebar hover `white/10`.

### Text
- **Ink** (`#1e1b4b`): Headlines, primary body (indigo-950).
- **Ink Muted** (`#64748b`): Descriptions, secondary, card meta.
- **Ink Subtle** (`#94a3b8`): Captions, footers, placeholders.

### Hairline & Semantic
- **Hairline** (`#ede9fe`): Borders `violet-100`, dividers.
- **Success** (`#059669`): Deterministic, approved, live badges.
- **Warning** (`#d97706`): Disclaimer amber, pending.
- **Error** (`#dc2626`): Destructive, validation.

## Typography

### Font Family
- **Geist Sans** — Geometric, neutral, supports `ss01` + `cv01` for tighter, premium headlines. Fallback: `system-ui, sans-serif`.
- **Geist Mono** — For report IDs, methodology snapshots, mono captions. Fallback: `ui-monospace`.

### Hierarchy

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|
| `display-xl` | 52px | 700 | 0.95 | -2.0px | Hero headline (Understand Yourself) |
| `display-lg` | 36px | 700 | 1.10 | -1.2px | Section headline (Featured) |
| `headline` | 24px | 600 | 1.20 | -0.6px | Card titles, detail headings |
| `body` | 15px | 400 | 1.60 | -0.05px | Default body, descriptions |
| `body-sm` | 13px | 400 | 1.50 | 0 | Card meta, pills |
| `caption` | 11px | 500 | 1.40 | 0.6px | Badges, overlines (INTELLIGENCE) |
| `button` | 14px | 500 | 1.20 | 0 | Button labels |
| `mono` | 12px | 400 | 1.50 | 0 | Report ID, code |

### Principles
- Tight tracking on display (-2.0px) for compact premium feel.
- Weight 700 only for hero, 600 for headlines, 400 for body — no intermediate 500 except buttons.
- Pair Geist Sans headlines with 15px relaxed body for readability.

## Layout

### Spacing System
- Base unit 4px. Tokens: `xxs` 4px · `xs` 8px · `sm` 12px · `md` 16px · `lg` 24px · `xl` 32px · `xxl` 48px · `section` 96px.

### Grid & Container
- Max content width: 1152px (`max-w-6xl`), centered, `px-4 sm:px-6`.
- Card grid: 4up (desktop) → 2up (tablet) → 1up (mobile). Gap 16px.

### Whitespace Philosophy
Generous section gaps (56-96px) and card padding (24px) create calm rhythm. Hero uses `py-14` + `gap-8` between copy and preview. No dense lists — each card breathes.

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| 0 (flat) | No shadow, `canvas` bg | Page background |
| 1 (lifted) | `surface-1` + `1px hairline` + `shadow-sm` | Cards, inputs |
| 2 (elevated) | `surface-1` + `shadow-lg` + `rounded-[28px]` | Hero preview mockup |
| 3 (focus) | `ring 2px primary` | Focused button/input |

## Shapes

### Border Radius Scale

| Token | Value | Use |
|---|---|---|
| `xs` | 4px | Tiny dots |
| `sm` | 6px | Inline tags |
| `md` | 8px | Small chips |
| `lg` | 12px | Buttons `rounded-xl`, inputs |
| `xl` | 16px | Cards `rounded-2xl` |
| `xxl` | 24px | Featured cards `rounded-3xl`, hero mockup `28px` |
| `pill` | 9999px | Pills, badges, nav |

## Components

### Buttons
**`button-primary`** — Gradient `violet-600 → indigo-600`, white text, `rounded-full`, `px-7 py-3.5`, shadow `0 4px 14px rgba(109,40,217,0.25)`, hover `violet-700 → indigo-700`.
**`button-secondary`** — White, violet-700 text, `1px violet-200` border, `rounded-full`, hover `violet-50`.

### Cards
**`card`** — White, `1px hairline`, `rounded-2xl`, `p-6`, `shadow-sm`.
**`card-elevated`** — Same + `rounded-3xl`/`28px`, `shadow-xl`, used for hero session preview.

### Inputs
**`text-input`** — White, `1px hairline`, `rounded-xl`, `p-3`, `text-sm`.
**`text-input-focused`** — + `ring 2px primary` at 50% opacity.

### Navigation
**`navbar`** — `rgba(255,255,255,0.8)` + `backdrop-blur-xl`, `h-[68px]`, `border-b violet-200/50`, pill nav `bg-violet-50/70`.
**`footer`** — White, `border-t violet-100`, trust pills `rounded-full border`.

## Do's and Don'ts

### Do
- Use violet-blue gradient only for primary CTAs and accent bars (top 1.5px on cards).
- Keep body text `slate-600`/`ink-muted` at 15px with `leading-relaxed`.
- Use `Badge` `rounded-full` with `caption` 11px tracking-widest for categories.

### Don't
- Don't use red/orange for primary actions — reserve for destructive/warning.
- Don't hardcode assessment content (questions/norms) in UI — read from `AssessmentVersion`.
- Don't add excessive animation — keep HMR-friendly, no gamification.

## Responsive Behavior

### Breakpoints
| Name | Width | Key Changes |
|---|---|---|
| Desktop-XL | 1440px | Default 6xl centered |
| Desktop | 1280px | 4-col card grid |
| Tablet | 1024px | 2-col grid, hero stacks |
| Mobile-Lg | 768px | Nav hamburger hidden, pills wrap |
| Mobile | 360px | Question controls full-width, 1-col |

### Touch Targets
- CTAs `h-10` (40px) minimum, `h-11` for `lg`.
- Inputs `h-10` + `py-3` on mobile.

### Collapsing Strategy
- Header nav collapses to hidden below `md`, CTA `Mulai Tes` stays.
- Hero `lg:grid-cols-[1.1fr_0.9fr]` stacks to single column on `1024px`.
- Sidebar superadmin `248px` fixed `lg:pl-[248px]`, drawer overlay on mobile.

## Iteration Guide

1. Reference tokens via `colors.*`, `typography.*`, `rounded.*`, `spacing.*` — don't hardcode hex.
2. Default body to `typography.body` weight 400, headlines to `display-xl`/`headline`.
3. Add new variants as separate `components:` entries (e.g., `button-destructive`).
4. Keep assessment content separate from presentation — UI reads `duration`/`itemCount` from `AssessmentVersion`.
5. For new pages, start from `card` + `button-primary` + `badge` and compose.

## Known Gaps
- No `tailwind.config.ts` — tokens live in `globals.css` `:root` + `@theme inline`.
- Assessment images are controlled assets (`stimulus_asset`) not in repo — placeholder only.
- Revenue is manual `Order` PENDING — needs Stripe/Xendit integration.
