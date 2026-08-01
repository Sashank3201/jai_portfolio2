# Living Portfolio — Design Spec

**Date:** 2026-08-01
**Project:** `jai_port4` — Jai Karthik portfolio
**Status:** Approved by user, ready for implementation planning

---

## 1. Problem

The portfolio is a single static `index.html`: 382 lines, ~40 KB of inline `style=`
attributes, vanilla JS, no build step. It works, but:

- Motion is one-shot `IntersectionObserver` reveals plus a start-lights intro. Nothing is
  scroll-*linked*, nothing transitions between states.
- Content is hardcoded markup. Adding a case study means copy-pasting a card.
- The site's own copy claims React, TypeScript, Tailwind and Animation as capabilities.
  Hand-rolled inline styles undersell that claim.
- The intro replays on every page load, including hard reloads.

## 2. Goal

Rebuild as a living, motion-led site on a real component stack, in an evolved visual
world, with a content schema that makes case studies data rather than markup.

## 3. Decisions

Each decision below was made with the user and is binding on implementation.

| # | Decision | Rationale |
|---|---|---|
| D1 | **Vite + React + TypeScript + Tailwind v4 + Motion** | Matches the stack the site claims. Motion supplies layout animation, scroll-linked timelines and shared-element transitions. |
| D2 | **Visual world: Telemetry** (dark pit-wall instrument cluster) | Largest legible jump from the incumbent cream paper; makes motion diegetic — the animation is the content, not decoration. |
| D3 | **F1 is metaphor only** | The user confirmed the racing angle reflects taste, not portfolio work. Cars stay in the visual world as atmosphere; they leave the work slots. |
| D4 | **Content schema + case-study detail routes** | Resolves a conflict in the user's answers: "motion & transitions only" (scope) vs. "real structure, placeholder copy" (content). The content answer is more specific and was chosen later, so it governs. |
| D5 | **Detail renders as an overlay route above a still-mounted Home** | The only arrangement that gives a true `layoutId` morph *and* shareable URLs *and* preserved Home scroll position. `AnimatePresence mode="wait"` unmounts Home first and kills the morph. |
| D6 | **Vite dev server pinned to port 3000; `serve.mjs` retired as the run command** | Keeps `node screenshot.mjs http://localhost:3000` working unchanged. A build step makes the static server unusable; this is a knowing deviation from `CLAUDE.md`. |
| D7 | **Current `index.html` moves to `legacy/index.html`** | Reversible. The incumbent is design evidence, not disposable. |
| D8 | **Ignition sequence runs once per session** (`sessionStorage`) | The incumbent replays on every reload. Repeat visitors and the user's own dev loop both suffer. |

### Out of scope (explicitly)

Live data feeds, a CMS, interactive set-pieces or easter eggs, real project content, a
blog, and a light/dark theme toggle.

The user's feature selection was "motion and transitions only". D4 carves out one
exception — the content schema and case-study routes — because the content answer
required them. Nothing else expands past motion. Work copy and imagery stay as
placeholders throughout.

---

## 4. Visual world — Telemetry

### 4.1 Palette

| Token | Hex | Role |
|---|---|---|
| `--carbon` | `#0B0D10` | base surface |
| `--raised` | `#14181D` | elevated panels |
| `--float` | `#1C2128` | floating / hovered |
| `--ink` | `#F2F4F7` | primary text |
| `--ink-dim` | `#7C8695` | secondary text |
| `--ink-faint` | `#4A5361` | rules, disabled |
| `--hot` | `#FF3B30` | brand, primary action |
| `--sector-grn` | `#00E0A4` | positive delta, "clear" |
| `--sector-ylw` | `#FFD60A` | caution, in-progress |

Measured contrast on `--carbon`: `--ink-dim` **5.3:1**, `--hot` **5.5:1**. Both pass
WCAG AA for normal text. `--hot` is nonetheless reserved for display type, accents and
UI chrome — never body copy — as a visual-hierarchy rule.

No default Tailwind palette values anywhere.

### 4.2 Depth

Three planes, separated by surface colour **and** a `1px rgba(242,244,247,.08)` hairline
**and** shadow: `carbon → raised → float`. Shadows are layered and colour-tinted at low
opacity — a deep blue-black ambient shadow, plus a red-tinted bloom on signal elements.
Flat single-value shadows are banned.

### 4.3 Typography

The incumbent uses Archivo for body text. Archivo's variable font carries a width axis
(`wdth` 62–125), so the evolution redeploys the same family at expanded width as the
display face, and hands body copy to a new one. Same lineage, clearly different result.

| Role | Family | Config |
|---|---|---|
| Display | **Archivo** variable, `wdth 125` | weight 800, tracking `-0.03em` at large sizes |
| Body / UI | **Instrument Sans** | weights 400, 600; line-height `1.7` |
| Data / eyebrows | **JetBrains Mono** | weights 400, 500; tabular figures mandatory; tracking `0.18em`–`0.34em` on eyebrows |

Five faces total. All three families are on Google Fonts. `preconnect` to
`fonts.googleapis.com` and `fonts.gstatic.com` is required.

### 4.4 Materials

Carbon micro-weave via an SVG noise filter; the incumbent's 46px hairline grid retained
as a continuity thread; layered radial gradients for depth; a very low-opacity scanline
sheen on data panels.

---

## 5. Architecture

```
jai_port4/
├─ index.html                  # Vite entry shell
├─ vite.config.ts              # server.port = 3000
├─ legacy/index.html           # the incumbent, preserved
└─ src/
   ├─ main.tsx
   ├─ App.tsx                  # router + AnimatePresence
   ├─ styles/theme.css         # Tailwind v4 @theme tokens
   ├─ content/work.ts          # typed WorkItem[]
   ├─ motion/
   │  ├─ tokens.ts             # durations, springs, easings
   │  ├─ variants.ts           # shared reveal / stagger variants
   │  └─ useReducedMotion.ts
   ├─ components/
   │  ├─ layout/     Nav · ProgressRail · Footer
   │  ├─ telemetry/  Readout · SectorBar · Counter · Delta
   │  └─ ui/         Button · Tag · Card · Rule
   ├─ sections/      Ignition · Hero · About · Capabilities · Work · Contact
   └─ routes/        Home.tsx · WorkDetail.tsx
```

### 5.1 Unit boundaries

- **`motion/tokens.ts`** is the single source of every duration, spring and easing. No
  component defines its own timing. Changing the site's motion feel is one file.
- **`content/work.ts`** is the single source of work items. No component hardcodes a
  project. Adding a case study is one array entry, zero markup.
- **`components/telemetry/*`** are presentational primitives with no knowledge of page
  layout. `Counter` takes a target number and spools to it; `SectorBar` takes a 0–1
  progress value and a state. They are usable in any section.
- **`sections/*`** compose primitives and own layout. They read content, never define it.

### 5.2 Routing and the shared-element morph

`react-router` v7, declarative mode. `/` renders Home. `/work/:slug` renders Home **and**
`WorkDetail` layered above it inside a single `AnimatePresence`. The work card's cover
image and the detail hero share a `layoutId`, producing a continuous morph.

**Edge case — direct URL entry.** If a visitor lands on `/work/:slug` cold, no card
exists to morph from. Detect the absent origin element and fall back to a plain fade-and-
rise entrance. This path must be tested explicitly; it is the common case for a shared
link.

**Edge case — unknown slug.** `/work/does-not-exist` renders a telemetry-styled "no
signal" state with a route back to `/work`, not a blank overlay.

---

## 6. Motion system

### 6.1 Tokens

- Entrance easing `cubic-bezier(0.16, 1, 0.3, 1)`
- Exit easing `cubic-bezier(0.7, 0, 0.84, 0)`
- Interactive spring `{ stiffness: 260, damping: 30 }`
- Durations: 180ms micro · 420ms standard · 720ms sectional · 1100ms set-piece
- Stagger base 60ms

### 6.2 Inventory

1. **Ignition** — the start-lights become a systems boot: sector bars fill, counters
   spool, the grid draws in, "LIGHTS OUT", curtain lifts. Under 2.6s. Skippable by
   click, Enter, Space or Escape. Runs once per session (D8).
2. **Progress rail** — three sector segments filling across About / Work / Contact,
   tinted by scroll velocity.
3. **Scroll choreography** — Motion's `useScroll` / `useTransform` replaces the one-shot
   observer, so elements are scroll-linked rather than merely triggered. Three parallax
   planes at differing rates.
4. **Counters** — `useMotionValue` spool-ups rendered in tabular figures so width never
   jitters.
5. **Work cards** — hover: image scale, telemetry overlay wipe, red border trace. Click:
   `layoutId` morph into the detail hero.
6. **Route transition** — carbon curtain wipe with a 1px `--hot` leading edge; reversed
   on back navigation, with Home's scroll position restored.
7. **Headings** — per-line clip reveal (mask + `translateY`). Not per-character: at
   148px that is expensive and reads as a gimmick.
8. **Cursor reticle** — a crosshair over interactive elements, `pointer: fine` only.

### 6.3 Constraints

- `transform` and `opacity` only. No `transition-all`. No layout-triggering properties.
- `will-change` is applied at interaction start and removed on completion.
- No raw scroll listeners; Motion's rAF-batched `useScroll` throughout.

### 6.4 Reduced motion

A single `useReducedMotion` hook drives every animated component — a first-class path,
not a fallback. Under `prefers-reduced-motion: reduce`: all motion degrades to 150ms
opacity fades, Ignition is skipped entirely, parallax is off, counters snap to their
final value, and the cursor reticle is disabled. The incumbent already honours reduced
motion; regressing it is a defect.

---

## 7. Content schema

```ts
export type Media = { src: string; alt: string; w: number; h: number };

export type WorkItem = {
  slug: string;        // URL segment, e.g. "signal-desk"
  index: string;       // display index, e.g. "01"
  title: string;
  year: string;
  category: string;
  summary: string;
  cover: Media;
  sections: Array<{ heading: string; body: string; media?: Media }>;
};
```

Four placeholder entries. Titles, categories and summaries are invented, neutral, and
carry no automotive claim (per D3). They are explicitly placeholder text for the user to
replace later; the implementation must not present them as real projects. Covers use
`https://placehold.co/` at the dimensions the layout expects.

The existing `uploads/car-*.jpg` files stay on disk and may be used as ambient
background treatment within the visual world. They must not be referenced by `work.ts`
or appear as a work cover.

---

## 8. Accessibility

Carried forward from the incumbent, non-negotiable:

- `:focus-visible` treatment mirroring every hover state
- Keyboard dismissal of Ignition (Enter / Space / Escape)
- `aria-hidden` on all decorative layers
- `lang`, `<title>`, meta description

Added for the new architecture:

- Route changes announce via an `aria-live="polite"` region and move focus to the detail
  heading
- `AnimatePresence` exit animations must not trap focus in the outgoing tree
- The cursor reticle is decorative and must never convey state on its own

---

## 9. Verification

Impeccable's bounded-pass rule and `CLAUDE.md`'s two-round minimum reconcile as:

1. Build fully.
2. **One batched inspection round** — desktop and mobile captured together via
   `node screenshot.mjs http://localhost:3000 <label>`.
3. Fix everything that round surfaces, in one batch.
4. **One confirming round.** Stop.

No open-ended self-QA loop.

Correctness checks that are not visual, and must be run rather than eyeballed:

- `/work/:slug` entered cold (no morph origin) renders correctly
- `/work/<unknown>` renders the no-signal state
- `prefers-reduced-motion: reduce` disables every item in §6.2
- Keyboard-only traversal of the full page and into and out of a detail route
- No console errors (`screenshot.mjs` already reports these)

---

## 10. Risks

| Risk | Mitigation |
|---|---|
| 1 file → ~25 files is the dominant cost of this work, not the motion. | Fallback: apply the Telemetry world and the full motion system to the single `index.html`. Retains most of the visual result, loses case-study routes. |
| Three font families on a dark hero threatens LCP. | Weights capped at five faces total, `preconnect` in place. If it measures badly, subset the display face. |
| `layoutId` morphs across route boundaries are the most fragile part of the build. | D5's overlay arrangement, plus the explicit cold-entry fallback in §5.2. |
| Dark + mono + accent is a saturated portfolio look. | Beaten with real tabular numerics, sector colour logic with actual meaning, expanded rather than condensed display type, and paper-white data cards floating on carbon. |

---

## 11. Next step

Implementation plan via the `writing-plans` skill.
