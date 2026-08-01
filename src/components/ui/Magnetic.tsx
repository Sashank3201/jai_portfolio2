import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { magnetic } from "../../motion/tokens";
import { useReducedMotion } from "../../motion/useReducedMotion";

type Props = {
  children: ReactNode;
  /** Fraction of the pointer's offset from centre that the element travels. */
  strength?: number;
  className?: string;
};

/**
 * Magnetic pull toward the pointer. Wraps a CTA; the child keeps its own
 * semantics and focus behaviour, this only moves the box.
 *
 * Coarse pointers are excluded — on touch there is no hover to anticipate, and
 * the transform would only fire after the tap has already landed.
 */
export function Magnetic({ children, strength = 0.32, className }: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [fine, setFine] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, magnetic);
  const sy = useSpring(y, magnetic);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia("(pointer: fine)");
    const sync = () => setFine(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  const active = fine && !reduced;

  useEffect(() => {
    if (!active) {
      x.set(0);
      y.set(0);
    }
  }, [active, x, y]);

  if (!active) return <span className={className}>{children}</span>;

  return (
    <motion.span
      ref={ref}
      className={`inline-block ${className ?? ""}`}
      style={{ x: sx, y: sy }}
      onPointerMove={(event) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
        y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
