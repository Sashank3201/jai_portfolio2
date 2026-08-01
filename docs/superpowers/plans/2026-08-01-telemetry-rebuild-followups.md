# Telemetry Rebuild — Follow-ups

Recorded at the end of the T18 verification round rather than fixed, per the
bounded-pass rule. Nothing here blocks the build; each is a known, deliberate gap.

## 1. Progress rail velocity tinting — spec §6.2 item 2

The spec says the rail is "tinted by scroll velocity". `ProgressRail` implements
per-segment fill but leaves every segment `--hot`. `useVelocity` needs real
scroll behaviour to tune thresholds against; guessing them in a plan would have
produced numbers to throw away.

**Where:** `src/components/layout/ProgressRail.tsx`

## 2. `transition-colors` is a literal exception to the motion constraint

Global Constraints state "animates `transform` and `opacity` only". Hover and
focus states on links use `transition-colors`, which animates `color`,
`border-color` and — as the verification round discovered — `outline-color`.

This is a knowing exception, not an oversight. Colour transitions are paint-only
and cheap, and the incumbent site did the same. The practical consequence is that
the focus ring fades in over 200ms rather than appearing instantly; if that ever
needs to be instant, drop `transition-colors` from the affected elements or scope
the transition to `color` alone.

**Where:** `Nav.tsx`, `Footer.tsx`, `Hero.tsx` ("Get in touch")

## 3. Ignition has no captured screenshot

Its behaviour is covered by 7 tests (once-per-session, all three dismiss keys,
click dismiss, reduced-motion skip, scroll-lock cleanup), but its *appearance* is
unverified: it auto-dismisses at ~2.9s and `screenshot.mjs` waits 3.5s before
capturing, so no run has photographed it. To see it, temporarily raise
`HOLD_AFTER_LAST_MS` in `src/sections/Ignition.tsx`, or clear `sessionStorage`
and watch a live reload.

## 4. Mobile has no section navigation

Nav links are `hidden … sm:inline`, so below 640px only "Hire me" is reachable.
This matches the incumbent (`legacy/index.html:47`), so it is preserved
behaviour rather than a regression — but it is worth revisiting, since mobile
visitors get no way to jump to Work.

**Where:** `src/components/layout/Nav.tsx`

## 5. Plan 2 — case studies

Out of scope for this plan by design: `/work/:slug` routes, the overlay-above-
mounted-Home arrangement, the `layoutId` card→hero morph, the two routing edge
cases (cold entry, unknown slug), and the route-change live region.

`src/content/work.ts` already carries `slug` and `sections` for exactly this, and
`getWork(slug)` is written and tested.
