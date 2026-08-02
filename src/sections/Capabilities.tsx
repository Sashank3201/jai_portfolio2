import { motion } from "motion/react";
import { useState } from "react";
import type { Compound } from "../components/ui/BlueprintCover";
import { SectionHead } from "../components/ui/SectionHead";
// Rows live in content/site.ts so the Setup Sheet and the rest of the copy
// stay in one editable place rather than being buried in markup.
import { craft as rows } from "../content/site";
import { Reveal } from "../motion/Reveal";
import { duration, ease } from "../motion/tokens";
import { useReducedMotion } from "../motion/useReducedMotion";

// The ring is not decoration: the hard compound is #F5F6F7, which is very
// nearly the paper world's own surface colour. Without an outline the dot
// disappears exactly where the day act lives.
const COMPOUND_CLASS: Record<Compound, string> = {
  soft: "bg-soft ring-1 ring-fg/20",
  medium: "bg-medium ring-1 ring-fg/20",
  hard: "bg-hard ring-1 ring-fg/45",
  inter: "bg-inter ring-1 ring-fg/20",
  wet: "bg-wet ring-1 ring-fg/20",
};

/**
 * Setup Sheet — rows, not cards.
 *
 * A pit-wall setup sheet is a ruled table, so this one is too. It is also the
 * deliberate opposite of the sections either side of it: About is an asymmetric
 * editorial split, Work is a pinned horizontal rail, and this is a full-width
 * ledger. No two adjacent sections share a container or a heading treatment.
 */
export function Capabilities() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState<string | null>(rows[0].n);

  return (
    <section
      id="capabilities"
      className="rail relative scroll-mt-24 overflow-hidden bg-bg-2 py-24"
    >
      <div aria-hidden="true" className="grid-rule pointer-events-none absolute inset-0 opacity-60" />

      <div className="relative">
        <SectionHead
          id="capabilities"
          lines={["What I run"]}
          className="mb-12"
          aside={
            <p className="font-data max-w-[32ch] text-[10px] uppercase leading-relaxed tracking-[0.18em] text-fg-dim">
              Compound denotes character, not skill level — soft is the
              experimental end, hard is what goes the distance.
            </p>
          }
        />

        {/* Ledger header. Hidden on mobile, where the rows stack. */}
        <div
          aria-hidden="true"
          className="font-data hidden grid-cols-[64px_minmax(0,1.1fr)_minmax(0,1.6fr)_180px] items-end gap-6 border-b border-fg/25 pb-3 text-[9px] uppercase tracking-[0.26em] text-fg-dim md:grid"
        >
          <span>Pos</span>
          <span>Discipline</span>
          <span>Notes</span>
          <span>Compound</span>
        </div>

        <ul>
          {rows.map((row, i) => {
            const isOpen = open === row.n;
            return (
              <li key={row.n} className="border-b border-rule">
                <Reveal delay={i * 0.08}>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : row.n)}
                    aria-expanded={isOpen}
                    aria-controls={`setup-${row.n}`}
                    className="group grid w-full grid-cols-[48px_1fr] items-baseline gap-4 py-7 text-left md:grid-cols-[64px_minmax(0,1.1fr)_minmax(0,1.6fr)_180px] md:gap-6"
                  >
                    <span className="font-tower text-[clamp(28px,3.4vw,46px)] leading-none text-fg-dim transition-colors duration-300 group-hover:text-livery">
                      {row.n}
                    </span>

                    <span className="font-display text-[clamp(21px,2.5vw,34px)] uppercase leading-tight tracking-[-0.02em] text-fg">
                      {row.title}
                    </span>

                    <span className="col-span-2 hidden text-[15px] leading-[1.7] text-fg-dim md:col-span-1 md:block">
                      {row.body}
                    </span>

                    <span className="font-data col-start-2 flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-fg-dim md:col-start-4">
                      <span
                        aria-hidden="true"
                        className={`h-3 w-3 rounded-full ${COMPOUND_CLASS[row.compound]}`}
                      />
                      {row.compound}
                      <span
                        aria-hidden="true"
                        className="ml-auto text-fg-dim transition-transform duration-300"
                        style={{ transform: isOpen ? "rotate(45deg)" : "none" }}
                      >
                        +
                      </span>
                    </span>
                  </button>
                </Reveal>

                <motion.div
                  id={`setup-${row.n}`}
                  initial={false}
                  animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                  transition={{
                    duration: reduced ? 0.15 : duration.standard,
                    ease: ease.entrance,
                  }}
                  className="overflow-hidden"
                >
                  <div className="grid gap-5 pb-8 md:grid-cols-[64px_minmax(0,1fr)] md:gap-6">
                    <span aria-hidden="true" className="hidden md:block" />
                    <div>
                      <p className="mb-5 max-w-[62ch] text-[15px] leading-[1.7] text-fg-dim md:hidden">
                        {row.body}
                      </p>
                      <p className="font-data mb-4 text-[9px] uppercase tracking-[0.26em] text-fg-dim opacity-70">
                        {row.compoundLabel}
                      </p>
                      <ul className="flex flex-wrap gap-2">
                        {row.stack.map((item) => (
                          <li
                            key={item}
                            className="font-data hairline bg-panel px-3 py-1.5 text-[11px] tracking-[0.06em] text-fg-dim"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
