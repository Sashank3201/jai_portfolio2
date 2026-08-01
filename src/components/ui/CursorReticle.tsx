import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { spring } from "../../motion/tokens";
import { useReducedMotion } from "../../motion/useReducedMotion";

/**
 * Decorative crosshair that follows a fine pointer. Purely ornamental — it
 * never conveys state on its own, and is absent for coarse pointers, touch,
 * and reduced motion.
 */
export function CursorReticle() {
  const reduced = useReducedMotion();
  const [fine, setFine] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    setFine(window.matchMedia("(pointer: fine)").matches);
  }, []);

  useEffect(() => {
    if (!fine || reduced) return;
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine, reduced, x, y]);

  if (!fine || reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[400] h-6 w-6 -translate-x-1/2 -translate-y-1/2"
      style={{ x: sx, y: sy }}
    >
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-livery/70" />
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-livery/70" />
    </motion.div>
  );
}
