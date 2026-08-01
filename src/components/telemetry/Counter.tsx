import { animate, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { duration, ease } from "../../motion/tokens";
import { useReducedMotion } from "../../motion/useReducedMotion";

type Props = {
  to: number;
  decimals?: number;
  className?: string;
};

/**
 * Spools from 0 to `to` when scrolled into view. Presentational only — knows
 * nothing about page layout, usable in any section.
 * `font-data` carries font-variant-numeric: tabular-nums (theme.css), which is
 * what stops the width jittering as digits change.
 */
export function Counter({ to, decimals = 0, className = "" }: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [value, setValue] = useState(reduced ? to : 0);

  useEffect(() => {
    if (reduced) {
      setValue(to);
      return;
    }
    if (!inView) return;
    const controls = animate(0, to, {
      duration: duration.setPiece,
      ease: ease.entrance,
      onUpdate: setValue,
    });
    return () => controls.stop();
  }, [inView, to, reduced]);

  return (
    <span ref={ref} className={`font-data ${className}`.trim()}>
      {value.toFixed(decimals)}
    </span>
  );
}
