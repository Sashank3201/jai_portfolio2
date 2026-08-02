# Jai Karthik — Portfolio

**Split Livery** — a race weekend in three acts, built on Vite + React + TypeScript +
Tailwind v4 + Motion.

## Run

```bash
npm install
npm run dev        # http://localhost:3000 (port is pinned; screenshot tooling targets it)
npm test           # vitest
npm run build      # tsc -b && vite build
```

## The design in one paragraph

The site inverts its own colour world as you scroll. A single registered custom
property, `--world` (0 = carbon night, 1 = warm paper day), is interpolated by
`src/motion/ThemeDriver.tsx` across the boundaries of Act II; every semantic colour in
`src/styles/theme.css` is a `color-mix(in oklab, …)` weighted by that number. So one
`setProperty` per frame cross-fades the entire page — type, rules, panels, nav glass,
shadows — at once. Acts I and III pin themselves to carbon regardless.

| Act | Sessions | World |
| --- | --- | --- |
| I | Ignition · **00** Starting Grid | night |
| II | **01** Formation Lap · **02** Setup Sheet · **03** Race | paper |
| III | **04** Podium · Footer | night |

Structure lives in `src/content/sessions.ts`. Motion timing lives in
`src/motion/tokens.ts` and nowhere else — changing the site's feel is one file.

## The wind tunnel

The hero sits over a live aerodynamic flow field. `src/components/hero/flow.ts` solves
**potential flow around a Joukowski aerofoil** — flow past a circle, where the answer is
classical, mapped to an aerofoil by `z = ζ + c²/ζ`, with circulation set by the Kutta
condition so the section actually lifts. `WindTunnel.tsx` advects ~2200 particles through
that field and colours them by **speed**, so the glow lands where the air genuinely
accelerates rather than where a gradient was painted.

It is real maths for a design reason: every work cover draws a NACA section, so putting
air over an aerofoil makes the hero and the work grid one idea instead of two
decorations. `flow.test.ts` asserts the physics — freestream convergence, upper-surface
acceleration at incidence, a far field that decays like a vortex, and no NaN across a
dense grid sample (the map inversion has a branch cut and that is where it would break).

Three constraints keep it honest:

- **The loop stops when the hero leaves the viewport** (IntersectionObserver). A particle
  sim running behind the footer of a long page is a battery bug.
- **Backing-store pixels are capped at 3.2M**, not just DPR. At 2560×1440 with DPR 2 the
  buffer is 14.7M pixels and the per-frame trail wash over it stalled page load outright.
- **Reduced motion draws one static frame** of streamlines — a real flow plot that simply
  does not move, never a blank rectangle.

The hero's `AIR` and `AoA` readouts are the actual freestream and incidence driving the
canvas, so the instrument styling reports something true.

## The rail

Every rail-aligned element on the page shares one left edge, and `.rail` in
`src/styles/theme.css` is the only thing that sets it. It is **padding-inline only** —
no `max-width`, no `mx-auto` — because the timing tower is `position: fixed; left: 0`,
so content has to be measured from the viewport edge to stay locked to it.

This replaced 15 hand-copied `pl-[210px] pr-16` + `max-w-[1560px]` sites that combined
three different ways and produced three different left edges above 1560px. At 1440 they
coincided exactly, so a single-width screenshot round showed nothing wrong while 1920 and
2560 were visibly broken. `node tools/verify-align.mjs` is the gate: it measures every
`.rail` content-box edge at 1280/1440/1920/2560 and fails on any spread over 1px.

Apply `.rail` to exactly one element per section. Never split the padding and a width
constraint across a section/inner-div pair — that pairing was the bug.

The hero's display size is derived from the rail too (`.monument`): available width
divided by the measured width-per-em of the longest line. A plain `vw` clamp cannot serve
a 40px rail and a 274px one at once.

## Content

Everything factual about the person is in **`src/content/site.ts`**. A social link
renders only when its `href` is non-empty, so an unfilled slot disappears rather than
shipping as a dead anchor.

Two things still need real values:

- `site.socials[].href` — GitHub / LinkedIn / X are empty and therefore hidden.
- `site.email` — currently `hello@jaikarthik.design`, inherited from the original
  design file and unverified.

Case studies live in **`src/content/work.ts`**. The four present entries are
**concept studies**, flagged `CONCEPT` in the UI; nothing on the page claims they are
client work. Replacing one is a single array entry, no markup changes.

## Covers are generated, not placeholder images

`src/components/ui/BlueprintCover.tsx` draws each cover as a parametric technical
drawing — a real NACA 4-digit aerofoil section, dimensioned and hatched, seeded
deterministically from the item's slug and tinted by its tyre compound. No network
request, crisp at any size.

This replaced `https://placehold.co/1600x900`. Four grey rectangles were the single
loudest "unfinished" signal on the previous build.

## Fonts are self-hosted

`public/fonts/*.woff2`, generated by `node tools/fetch-fonts.mjs`, which also writes
`src/styles/fonts.css`. **Anybody** (requested across both its `wdth` 50–150 and `wght`
400–900 axes, so one file gives the expanded monument *and* the compressed timing
numerals), **Space Grotesk** for body copy, **JetBrains Mono** for data.

Anybody replaced Archivo because Archivo is a neutral grotesque, and neutrality was a
large part of why the site read as generic. Note that `.monument`'s divisor is
face-specific — "KARTHIK" is 6.78em wide in Anybody against ~5.86em in Archivo, and
carrying the old value across the swap overflowed the rail by ~140px.

Not linked from `fonts.googleapis.com`: that makes the site's entire typographic
identity depend on a third party, and when the request fails every heading silently
falls back to `system-ui`.

## Images

`public/uploads/` holds the **real artwork** — these are not generated placeholders,
whatever earlier revisions of this file claimed.

| File | Used as |
| --- | --- |
| `pasted-1784785851193-0.png` | hero figure — F1 technical drawing |
| `pasted-1784802537192-0.png` | Formation Lap artwork (a portrait slot is open) |
| `car-porsche-h.jpg` | hero atmosphere, duotone |
| `car-white-h.jpg` · `car-mustang-h.jpg` | act dividers, duotone |
| `car-ferrari-h.jpg` | **unused** — carries another designer's watermark |

Racing imagery is atmosphere, never portfolio work, and it is captioned as such on the
page. `src/content/work.test.ts` enforces that no car image can become a work cover.

Import new exports with `node tools/import-assets.mjs`.

## Verification

```bash
npm test                          # unit + component
node tools/verify-align.mjs       # one left edge at 1280/1440/1920/2560
node tools/verify-motion.mjs      # reduced-motion contract + world-inversion cover
node tools/verify-a11y.mjs        # focus-ring contrast
node tools/capture.mjs <label>    # desktop + mobile + ultrawide at real scroll positions
```

`tools/capture.mjs` takes **viewport** shots at scroll positions rather than one
full-page image, because every set-piece here is scroll-driven — a full-page capture
renders the whole document at scrollY 0, where the world inversion, the pinned Work
rail and the blueprint scrub are all still in their initial state.

## Reduced motion

`src/motion/useReducedMotion.ts` is the single driver, and the reduced path is
first-class rather than a fallback: Lenis is destroyed outright (not set to zero
duration), Ignition is skipped, the world snaps at the boundary instead of
interpolating, the Work rail becomes a static grid, and the speed trace, cursor
reticle and magnetic CTAs are absent.

## Legacy

`legacy/index.html` is the pre-rebuild static page, kept as design evidence. Its
relative `uploads/…` image paths refer to the pre-`public/` asset location and no
longer resolve.
