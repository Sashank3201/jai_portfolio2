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
