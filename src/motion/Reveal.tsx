import { motion } from "motion/react";
import type { ReactNode } from "react";
import { duration, ease, reducedDuration } from "./tokens";
import { useReducedMotion } from "./useReducedMotion";

type Props = {
  children: ReactNode;
  /** Seconds. Sections use multiples of the 60ms stagger base. */
  delay?: number;
  y?: number;
  className?: string;
};

/**
 * Scroll-triggered entrance. Under reduced motion it becomes a 150ms opacity
 * fade with no translation and no delay.
 */
export function Reveal({ children, delay = 0, y = 24, className }: Props) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={
        reduced
          ? { duration: reducedDuration }
          : { duration: duration.sectional, ease: ease.entrance, delay }
      }
    >
      {children}
    </motion.div>
  );
}
