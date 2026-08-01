/**
 * Single source of truth for every duration, curve and spring on the site.
 * No component defines its own timing — changing the site's motion feel is a
 * change to this file alone.
 * Durations are in seconds (Motion's unit); the spec states them in ms.
 */
export const duration = {
  micro: 0.18,
  standard: 0.42,
  sectional: 0.72,
  setPiece: 1.1,
} as const;

export const ease = {
  entrance: [0.16, 1, 0.3, 1],
  exit: [0.7, 0, 0.84, 0],
} as const;

export const spring = { stiffness: 260, damping: 30 } as const;

export const stagger = 0.06;

/** Every animation collapses to this under prefers-reduced-motion. */
export const reducedDuration = 0.15;

/* --- Set-piece tokens ------------------------------------------------------
   Kept as separate exports rather than folded into `duration`/`spring`, whose
   shapes are pinned by tokens.test.ts. */

/** Smoothing applied to the pinned Work section's horizontal travel. Softer
 *  than the interactive spring — a pinned rail that snaps feels twitchy. */
export const pin = { stiffness: 90, damping: 26, mass: 0.6 } as const;

/** Seconds for an SVG stroke to draw itself (border traces, blueprint reveal). */
export const traceDraw = 1.4;

/** Pointer-follow spring for magnetic CTAs. Loose enough to read as attraction
 *  rather than as a cursor lock. */
export const magnetic = { stiffness: 180, damping: 17, mass: 0.4 } as const;

/** Lenis inertial-scroll feel. `lerp` over `duration` so it stays framerate
 *  independent. */
export const smoothScroll = { lerp: 0.11, wheelMultiplier: 1, touchMultiplier: 1.7 } as const;
