import { ClipReveal } from "../../motion/ClipReveal";
import { Reveal } from "../../motion/Reveal";
import { sessions } from "../../content/sessions";

type Props = {
  /** Session id from content/sessions.ts — the numeral and label come from there
   *  so a renamed act can never drift between the tower, the nav and here. */
  id: string;
  lines: string[];
  accentLast?: boolean;
  aside?: React.ReactNode;
  className?: string;
};

/**
 * The eyebrow-and-heading pair every act shares.
 *
 * Extracted because there are eight sections now and the pattern was already
 * copy-pasted four times — a renamed session would have drifted out of sync
 * with the timing tower on the fifth.
 */
export function SectionHead({ id, lines, accentLast, aside, className }: Props) {
  const session = sessions.find((s) => s.id === id);

  return (
    <div className={`flex flex-wrap items-end justify-between gap-x-10 gap-y-6 ${className ?? ""}`}>
      <div>
        <Reveal>
          <p className="font-data mb-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-fg-dim">
            <span aria-hidden="true" className="h-px w-10 bg-livery" />
            {session?.pos} — {session?.label}
          </p>
        </Reveal>
        <ClipReveal
          lines={lines}
          accentLast={accentLast}
          className="font-display uppercase leading-[0.86] tracking-[-0.035em]"
          lineClassName="text-[clamp(42px,6.6vw,104px)]"
        />
      </div>
      {aside && <Reveal delay={0.12}>{aside}</Reveal>}
    </div>
  );
}
