import type { Variants } from "motion/react";
import { duration, ease, stagger } from "./tokens";

/** Parent that staggers its children on the spec's 60ms base. */
export function staggerParent(childDelay = 0): Variants {
  return {
    hidden: {},
    shown: {
      transition: { staggerChildren: stagger, delayChildren: childDelay },
    },
  };
}

/** Child of a staggerParent. Transform + opacity only. */
export const revealChild: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.sectional, ease: ease.entrance },
  },
};
