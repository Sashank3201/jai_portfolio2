# Jai Karthik — portfolio

A short, quiet portfolio. Vite + React + TypeScript + Tailwind v4 + Motion.

```bash
npm install
npm run dev                    # http://localhost:3000
npm test
npm run build
```

## What this is

Four sections and a footer: hero, what I do, about, contact. That's the whole site.

It is deliberately small. There are no shipped projects yet, so there is no project
grid — an earlier version carried four invented case studies ("Signal Desk", "Vector
Console"), a fabricated "38 shipped / 7 years" stat line, and a client-availability
claim. Padding a portfolio with work that doesn't exist is what made it feel hollow, and
no amount of styling fixed that. `src/content/site.ts` holds everything factual and is
meant to be edited.

## Design rules

Three, enforced in `src/styles/theme.css`:

1. **Sentence case.** Every earlier version set the entire site in uppercase with
   0.2–0.34em tracking, which is most of why it read as a race poster rather than a
   product. Uppercase survives only on mono micro-labels.
2. **One accent, rarely.** Red is F1's and it stays, but as a signal rather than a
   surface. If more than two or three things are red on a screen, it's wrong.
3. **Neutrals do the work.** An 8-step neutral ramp, hairline borders, small radii.
   Depth comes from value, not decoration.

Type is **Inter** throughout with **JetBrains Mono** for labels, self-hosted via
`node tools/fetch-fonts.mjs` — not linked from Google, because that makes the site's
typography depend on a third party and every heading silently falls back to `system-ui`
when it fails.

## What was removed, and why

The previous build had a pinned horizontal work rail, a fixed timing tower, a scroll-driven
day/night theme inversion, a live wind-tunnel particle canvas solving potential flow around
a Joukowski aerofoil, a start-lights intro curtain, and full-bleed duotone dividers.

All of it was well-built and all of it was wrong for the brief, which is "clean and
minimal". F1 survives as the accent colour and the mono labels. Everything else about it
was costume. The git history has the lot if any of it is ever wanted back.

## The layout invariant

`.page` is the single content column — centred, capped, padding-only. Apply it to exactly
one element per section.

`node tools/verify-layout.mjs` asserts every `.page` shares one left edge at 390 / 768 /
1280 / 1440 / 1920 / 2560 and that nothing overflows horizontally. This gate earned its
keep once already: an earlier build combined a max-width and a left padding three
different ways and had three different left edges above 1560px — invisible at 1440, which
is the only width that had been checked.

## Still to fill in

- `site.socials[].href` — GitHub / LinkedIn / X are empty, so those links don't render.
- `site.email` — currently `hello@jaikarthik.design`, inherited and unverified.
- Real projects. When they exist, a work section goes back in — built around them rather
  than around placeholders.

## Verification

```bash
npm test                       # unit + component
node tools/verify-layout.mjs   # one content column at six widths
node tools/verify-a11y.mjs     # focus rings + reduced-motion contract
```

`legacy/index.html` is the original static page, kept as design evidence. Its relative
`uploads/…` paths refer to the pre-`public/` asset location and no longer resolve.
