import type { ReactNode } from "react";

type Props = { label: string; children: ReactNode; className?: string };

/** Label-over-value instrument block. Layout-agnostic. */
export function Readout({ label, children, className = "" }: Props) {
  return (
    <div className={`flex flex-col gap-1 ${className}`.trim()}>
      <span className="font-data text-[10px] uppercase tracking-[0.24em] text-ink-dim">
        {label}
      </span>
      <span className="font-data text-lg text-ink">{children}</span>
    </div>
  );
}
