import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "./useReducedMotion";

type Props = { rate: number; className?: string; children: ReactNode };

/**
 * Scroll-LINKED depth layer — position tracks scroll continuously rather than
 * firing once on entry. Uses Motion's rAF-batched useScroll; no raw scroll
 * listener anywhere. Static under reduced motion.
 * `rate` is the fraction of scroll distance the layer travels (0.1 subtle,
 * 0.4 strong).
 */
export function Parallax({ rate, className, children }: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", `${rate * 100}%`]);

  if (reduced) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
