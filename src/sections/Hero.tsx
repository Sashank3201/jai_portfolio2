import { motion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { WindTunnel, type TunnelState } from "../components/hero/WindTunnel";
import { SessionTimer } from "../components/telemetry/SessionClock";
import { Magnetic } from "../components/ui/Magnetic";
import { site } from "../content/site";
import { ClipReveal } from "../motion/ClipReveal";
import { duration, ease, spring } from "../motion/tokens";
import { useReducedMotion } from "../motion/useReducedMotion";

const disciplines = [
  { n: "01", label: "Interface Design" },
  { n: "02", label: "Frontend Engineering" },
  { n: "03", label: "Applied AI" },
];

/**
 * The hero sits over a live aerodynamic flow field. The section behind the name
 * is a real Joukowski aerofoil and the streamlines are the analytic solution
 * for flow around it, so the colour that reads as "fast" is genuinely where the
 * air accelerates.
 *
 * That choice ties the page together rather than decorating it: every work
 * cover in `ui/BlueprintCover.tsx` draws a NACA section, and this is those
 * sections in a wind tunnel.
 */
export function Hero() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [tunnel, setTunnel] = useState<TunnelState>({ kmh: 248, aoa: 5.2 });

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "-10%"]);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  const beat = { line: 0.15, name: 0.3, mark: 0.95, meta: 1.0, tail: 1.2, corner: 1.4 };

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden bg-carbon text-ink"
    >
      <WindTunnel className="absolute inset-0 -z-20 h-full w-full" onState={setTunnel} />

      {/* Scrim — directional, not a blanket. An even wash heavy enough to
          protect the copy also erased the flow field it was protecting it from.
          This keeps weight over the upper-left where the type lives and lets
          the lower-right, where the section sits, stay legible as air. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(105deg,rgba(8,9,11,0.93)_0%,rgba(8,9,11,0.82)_34%,rgba(8,9,11,0.45)_62%,rgba(8,9,11,0.18)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(8,9,11,0.85)_0%,transparent_22%,transparent_74%,rgba(8,9,11,0.55)_100%)]"
      />
      {/* Anchored to the copy column specifically. A global scrim strong enough
          for this job washed the whole field out; this one only darkens the
          ~45% of the frame the text actually occupies. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(58%_46%_at_16%_72%,rgba(8,9,11,0.95)_0%,rgba(8,9,11,0.78)_46%,transparent_78%)]"
      />
      <div aria-hidden="true" className="grid-rule absolute inset-0 -z-10 opacity-25" />
      <div aria-hidden="true" className="grain absolute inset-0 -z-10 opacity-35" />

      <motion.div
        className="rail relative w-full py-24"
        style={reduced ? undefined : { y, opacity: fade }}
      >
        {/* --- Eyebrow row ------------------------------------------------ */}
        <motion.div
          className="font-data mb-8 flex items-baseline justify-between gap-6 text-[10px] uppercase tracking-[0.32em] text-ink-dim sm:mb-11"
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

        {/* --- The name ---------------------------------------------------- */}
        <ClipReveal
          as="h1"
          lines={["Jai", "Karthik"]}
          delay={beat.name}
          className="font-display uppercase leading-[0.82] tracking-[-0.04em]"
          lineClassName="monument"
        />

        {/* --- Start line -------------------------------------------------- */}
        <motion.div
          aria-hidden="true"
          className="mt-9 flex origin-left items-center"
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

        {/* --- Role, tagline, disciplines ---------------------------------- */}
        {/* All copy stays in one left-hand column. Splitting it into two and
            floating the disciplines on the right put them directly over the
            aerofoil's hottest, brightest region, where they measured 3.5:1.
            One column means one area needs shielding and the rest of the frame
            is free to be air. */}
        <motion.div
          className="mt-9 max-w-[52ch]"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.sectional, ease: ease.entrance, delay: beat.meta }}
        >
          <p className="font-data text-[clamp(11px,1.15vw,14px)] uppercase tracking-[0.3em] text-ink">
            Frontend designer <span className="px-1 text-ink-dim">×</span> AI
          </p>
          <p
            data-hero="tagline"
            className="mt-5 text-[clamp(15px,1.2vw,18px)] leading-[1.65] text-[#C3CAD4]"
          >
            {site.tagline}
          </p>

          {/* Numeral + label, no bordered boxes — the boxes were a chunk of
              what made the first version feel heavy. */}
          <ul
            data-hero="disciplines"
            className="font-data mt-7 flex flex-wrap gap-x-7 gap-y-3 text-[10px] uppercase tracking-[0.2em] text-[#C3CAD4]"
          >
            {disciplines.map((d) => (
              <li key={d.n} className="flex items-baseline gap-2.5">
                <span className="font-tower text-[15px] text-livery">{d.n}</span>
                {d.label}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* --- Actions ------------------------------------------------------ */}
        <motion.div
          className="mt-11 flex flex-wrap items-center gap-x-8 gap-y-5"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.sectional, ease: ease.entrance, delay: beat.tail }}
        >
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
          <a
            href="#contact"
            className="font-data border-b border-[rgba(245,246,247,0.3)] pb-1 text-[11px] uppercase tracking-[0.2em] text-ink-dim transition-colors duration-200 hover:border-livery hover:text-ink focus-visible:text-ink"
          >
            Get in touch
          </a>
        </motion.div>
      </motion.div>

      {/* --- Corner telemetry --------------------------------------------- */}
      {/* Absolute, so it can never add to the section's height. The air speed
          and incidence are the actual values driving the canvas — the same rule
          that removed "38 shipped" and "7 years". */}
      <motion.div
        className="rail font-data pointer-events-none absolute inset-x-0 bottom-7 flex items-end justify-between gap-6 text-[10px] uppercase tracking-[0.28em] text-ink-dim"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: duration.sectional, ease: ease.entrance, delay: beat.corner }}
      >
        <ScrollCue reduced={reduced} />
        <span className="flex flex-wrap justify-end gap-x-5 tabular-nums">
          <span>
            Air <span className="text-ink">{tunnel.kmh}</span> km/h
          </span>
          <span className="hidden sm:inline">
            AoA <span className="text-ink">{tunnel.aoa}</span>°
          </span>
          <span className="text-ink">
            <SessionTimer />
          </span>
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
