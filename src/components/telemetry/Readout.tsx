import type { ReactNode } from "react";

type Props = {
  label: string;
  children: ReactNode;
  /** Livery-red value, for the one readout in a cluster that carries status. */
  accent?: boolean;
  className?: string;
};

/**
 * Label-over-value instrument block. Layout-agnostic, and it reads the semantic
 * world colours rather than a fixed palette, so one component stays legible on
 * carbon and on paper alike.
 */
export function Readout({ label, children, accent, className = "" }: Props) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`.trim()}>
      <span className="font-data text-[9px] uppercase tracking-[0.28em] text-fg-dim opacity-70">
        {label}
      </span>
      <span
        className={`font-data text-[13px] tracking-[0.1em] ${accent ? "text-livery" : "text-fg"}`}
      >
        {children}
      </span>
    </div>
  );
}
