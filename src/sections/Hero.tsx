import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { SessionTimer } from "../components/telemetry/SessionClock";
import { Magnetic } from "../components/ui/Magnetic";
import { site } from "../content/site";
import { ClipReveal } from "../motion/ClipReveal";
import { Reveal } from "../motion/Reveal";
import { duration, ease, spring } from "../motion/tokens";
import { useReducedMotion } from "../motion/useReducedMotion";

/**
 * Starting Grid.
 *
 * Built in the language of the divider→editorial moment that actually landed:
 * full-bleed duotone photography with large display type over it, rather than
 * type alone on an empty field. The car supplies the atmosphere; the grade
 * pulls it into the livery palette so it belongs to the page instead of sitting
 * on top of it.
 *
 * Not car-ferrari-h.jpg — that file carries another designer's watermark across
 * the middle of the frame, legible behind the type.
 */
export function Hero() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.18]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "-16%"]);
  const copyFade = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  const beat = { eyebrow: 0.15, name: 0.28, rule: 0.2, mark: 0.9, meta: 1.0, corner: 1.3 };

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-carbon text-ink"
    >
      {/* --- Plate ------------------------------------------------------- */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 -z-20"
        style={reduced ? undefined : { y: imgY, scale: imgScale }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(115deg,#08090B_0%,#7d0300_62%,#E10600_108%)]" />
        {/* Held back and softened. At full clarity the car's sponsor decals —
            Microsoft, PETRONAS, TeamViewer — read as legible words behind the
            name, which is someone else's branding competing with the only word
            on the page that matters. */}
        <img
          src="/uploads/car-porsche-h.jpg"
          alt=""
          className="absolute inset-0 h-full w-full scale-105 object-cover object-[56%_46%] opacity-[0.34] blur-[2px] mix-blend-luminosity"
        />
      </motion.div>

      {/* Grade. Cool the shadows, throw a warm rim from upper-right, then seat
          the whole frame on a deep base the copy can live on. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(85%_65%_at_80%_14%,rgba(225,6,0,0.34)_0%,transparent_58%)] mix-blend-screen"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#08090b_5%,rgba(8,9,11,0.9)_30%,rgba(8,9,11,0.42)_62%,rgba(8,9,11,0.7)_100%)]"
      />
      <div aria-hidden="true" className="grid-rule absolute inset-0 -z-10 opacity-45" />
      <div aria-hidden="true" className="grain absolute inset-0 -z-10 opacity-50" />

      {/* --- Copy -------------------------------------------------------- */}
      <motion.div
        className="rail relative w-full pb-28 pt-36"
        style={reduced ? undefined : { y: copyY, opacity: copyFade }}
      >
        <motion.div
          className="font-data mb-7 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 text-[10px] uppercase tracking-[0.32em] text-ink-dim"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.sectional, ease: ease.entrance, delay: beat.eyebrow }}
        >
          <span>00 — Starting Grid</span>
          <span className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-[6px] w-[6px] rounded-full bg-signal" />
            {site.availability}
          </span>
        </motion.div>

        <ClipReveal
          as="h1"
          lines={["Jai", "Karthik"]}
          delay={beat.name}
          className="font-display uppercase leading-[0.84] tracking-[-0.04em] [text-shadow:0_20px_70px_rgba(0,0,0,0.55)]"
          lineClassName="monument"
        />

        {/* Start line — the red mark and the rule are one element. Floated
            separately beneath the name it read as a stray shape. */}
        <motion.div
          aria-hidden="true"
          className="mt-9 flex origin-left items-center"
          initial={reduced ? { opacity: 0 } : { scaleX: 0 }}
          animate={reduced ? { opacity: 1 } : { scaleX: 1 }}
          transition={
            reduced
              ? { duration: 0.15 }
              : { duration: duration.setPiece, ease: ease.entrance, delay: beat.rule }
          }
        >
          <motion.span
            className="block h-[3px] w-[clamp(56px,7vw,128px)] bg-livery"
            initial={reduced ? undefined : { scaleY: 0 }}
            animate={reduced ? undefined : { scaleY: 1 }}
            transition={{ ...spring, type: "spring", delay: beat.mark }}
          />
          <span className="block h-px flex-1 bg-[rgba(245,246,247,0.18)]" />
        </motion.div>

        <Reveal delay={beat.meta} className="mt-9 max-w-[52ch]">
          <p className="font-data text-[clamp(11px,1.15vw,14px)] uppercase tracking-[0.3em] text-ink">
            Frontend designer <span className="px-1 text-ink-dim">×</span> AI
          </p>
          {/* data-hero is a test hook: tools/verify-motion.mjs samples the
              rendered pixels behind this block and asserts 4.5:1, because a
              nominal background colour means nothing when the background is a
              photograph. */}
          <p
            data-hero="tagline"
            className="mt-5 text-[clamp(15px,1.2vw,18px)] leading-[1.65] text-[#C8CFD8]"
          >
            {site.tagline}
          </p>
        </Reveal>

        <Reveal delay={beat.meta + 0.14} className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Magnetic>
            <a
              href="#work"
              className="group inline-flex items-center gap-3 bg-ink px-8 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-carbon"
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
          <a
            href="#contact"
            className="font-data border-b border-[rgba(245,246,247,0.3)] pb-1 text-[11px] uppercase tracking-[0.2em] text-ink-dim transition-colors duration-200 hover:border-livery hover:text-ink focus-visible:text-ink"
          >
            Get in touch
          </a>
        </Reveal>
      </motion.div>

      {/* --- Corner readouts. Absolute, so they can never add height ------ */}
      <motion.div
        className="rail font-data pointer-events-none absolute inset-x-0 bottom-7 flex items-end justify-between gap-6 text-[10px] uppercase tracking-[0.28em] text-ink-dim"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: duration.sectional, ease: ease.entrance, delay: beat.corner }}
      >
        <ScrollCue reduced={reduced} />
        <span className="tabular-nums text-ink">
          <SessionTimer />
        </span>
      </motion.div>
    </section>
  );
}

function ScrollCue({ reduced }: { reduced: boolean }) {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center gap-3">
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
