import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { SessionTimer } from "../components/telemetry/SessionClock";
import { Magnetic } from "../components/ui/Magnetic";
import { ClipReveal } from "../motion/ClipReveal";
import { duration, ease, spring } from "../motion/tokens";
import { useReducedMotion } from "../motion/useReducedMotion";

/**
 * MONUMENT.
 *
 * The name is the object; everything else is a caption to it. The previous
 * hero carried ten content blocks, four chrome layers and five stacked
 * background layers, and the result read as dense rather than confident.
 * This one carries five things and one background.
 *
 * What left, and where it went: the tagline moved to About, the three
 * discipline chips to the Setup Sheet, the blueprint figure to About as a
 * second plate, and the four-value telemetry bar down to a single live
 * session clock in the corner. Nothing was deleted for its own sake.
 */
export function Hero() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // One gesture on exit, not three. The page moves past the monument.
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "-12%"]);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  // Entrance beats. Held here rather than scattered through the tree so the
  // choreography can be read in one place.
  const beat = { line: 0.15, name: 0.3, mark: 0.95, meta: 1.05, corner: 1.35 };

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden bg-carbon text-ink"
    >
      {/* One background layer. A single vignette plus the rail-aligned
          lattice, both barely there — the type does the work. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_50%_0%,rgba(225,6,0,0.07)_0%,transparent_58%)]"
      />
      <div aria-hidden="true" className="grid-rule absolute inset-0 -z-10 opacity-45" />
      <div aria-hidden="true" className="grain absolute inset-0 -z-10 opacity-40" />

      <motion.div
        className="rail relative w-full"
        style={reduced ? undefined : { y, opacity: fade }}
      >
        {/* --- Eyebrow row ------------------------------------------------ */}
        <motion.div
          className="font-data mb-10 flex items-baseline justify-between gap-6 text-[10px] uppercase tracking-[0.32em] text-ink-dim sm:mb-14"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.sectional, ease: ease.entrance, delay: beat.line }}
        >
          <span>00 / Starting Grid</span>
          <span className="hidden items-center gap-2.5 sm:flex">
            <span aria-hidden="true" className="h-[6px] w-[6px] rounded-full bg-signal" />
            Open to work
          </span>
        </motion.div>

        {/* --- The monument ----------------------------------------------- */}
        {/* Ink-white. The only red here is the leading run of the start line. */}
        <ClipReveal
          as="h1"
          lines={["Jai", "Karthik"]}
          delay={beat.name}
          className="font-display uppercase leading-[0.82] tracking-[-0.04em]"
          lineClassName="monument"
        />

        {/* --- Start line -------------------------------------------------- */}
        {/* The red mark and the rule are one element, not two. Floated on its
            own beneath the name, a detached red block read as a stray shape;
            as the leading run of the line it reads as a start marker, which is
            what it was always meant to be. */}
        <motion.div
          aria-hidden="true"
          className="mt-10 flex origin-left items-center sm:mt-12"
          initial={reduced ? { opacity: 0 } : { scaleX: 0 }}
          animate={reduced ? { opacity: 1 } : { scaleX: 1 }}
          transition={
            reduced
              ? { duration: 0.15 }
              : { duration: duration.setPiece, ease: ease.entrance, delay: beat.line }
          }
        >
          <motion.span
            className="block h-[3px] w-[clamp(56px,7vw,128px)] bg-livery"
            initial={reduced ? undefined : { scaleY: 0 }}
            animate={reduced ? undefined : { scaleY: 1 }}
            transition={{ ...spring, type: "spring", delay: beat.mark }}
          />
          <span className="block h-px flex-1 bg-[rgba(245,246,247,0.16)]" />
        </motion.div>

        {/* --- Meta row ---------------------------------------------------- */}
        <motion.div
          className="mt-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-8"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.sectional, ease: ease.entrance, delay: beat.meta }}
        >
          <p className="font-data text-[clamp(11px,1.15vw,14px)] uppercase tracking-[0.3em] text-ink">
            Frontend designer <span className="px-1 text-ink-dim">×</span> AI
          </p>

          <Magnetic>
            <a
              href="#work"
              className="group inline-flex items-center gap-3 bg-livery px-8 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-white"
            >
              See the work
              <span
                aria-hidden="true"
                className="font-data inline-block transition-transform duration-200 group-hover:translate-x-1"
              >
                →
              </span>
            </a>
          </Magnetic>
        </motion.div>
      </motion.div>

      {/* --- Corner values ------------------------------------------------ */}
      {/* Absolute, so they can never add to the section's height. That is what
          pushed the old timing bar below the fold. */}
      <motion.div
        className="rail font-data pointer-events-none absolute inset-x-0 bottom-7 flex items-end justify-between text-[10px] uppercase tracking-[0.28em] text-ink-dim"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: duration.sectional, ease: ease.entrance, delay: beat.corner }}
      >
        <ScrollCue reduced={reduced} />
        <span className="tabular-nums">
          <SessionTimer />
        </span>
      </motion.div>
    </section>
  );
}

function ScrollCue({ reduced }: { reduced: boolean }) {
  return (
    <span aria-hidden="true" className="flex items-center gap-3">
      Scroll
      <span className="relative block h-5 w-px overflow-hidden bg-[rgba(245,246,247,0.24)]">
        {!reduced && (
          <motion.span
            className="absolute inset-x-0 top-0 block h-1/2 bg-livery"
            animate={{ y: ["-100%", "200%"] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </span>
    </span>
  );
}
