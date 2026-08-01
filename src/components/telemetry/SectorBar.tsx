import { motion } from "motion/react";
import { duration, ease, reducedDuration } from "../../motion/tokens";
import { useReducedMotion } from "../../motion/useReducedMotion";

type Props = {
  /** 0–1. Values outside the range are clamped. */
  progress: number;
  state?: "idle" | "active" | "clear";
  className?: string;
};

const FILL: Record<NonNullable<Props["state"]>, string> = {
  idle: "bg-ink-faint",
  active: "bg-sector-ylw",
  clear: "bg-sector-grn",
};

export function SectorBar({ progress, state = "idle", className = "" }: Props) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      className={`h-[3px] w-full overflow-hidden bg-float ${className}`.trim()}
    >
      {/* scaleX rather than width — transform only, never layout. */}
      <motion.div
        className={`h-full w-full origin-left ${FILL[state]}`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: clamped }}
        transition={
          reduced
            ? { duration: reducedDuration }
            : { duration: duration.standard, ease: ease.entrance }
        }
      />
    </div>
  );
}
