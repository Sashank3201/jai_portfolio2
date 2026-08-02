import { motion } from "motion/react";
import { SessionTimer } from "../../components/telemetry/SessionClock";
import { Magnetic } from "../../components/ui/Magnetic";
import { site } from "../../content/site";
import { ClipReveal } from "../../motion/ClipReveal";
import { duration, ease } from "../../motion/tokens";
import { useReducedMotion } from "../../motion/useReducedMotion";

const MARQUEE = [
  "Interface Design",
  "Frontend Engineering",
  "Applied AI",
  "Design Systems",
  "Motion",
  "Agentic UX",
];

/**
 * VARIANT D — SPLIT EDITORIAL.
 *
 * A hard vertical split rather than a layered field: photograph on the left,
 * a saturated livery block on the right, and a marquee running across the seam
 * that ties them together. High contrast, no gradients, no atmosphere.
 *
 * This is the brutalist end of the range — the composition is the design, not
 * the texture.
 */
export function HeroD() {
  const reduced = useReducedMotion();

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-carbon text-ink">
      <div className="grid min-h-[100svh] lg:grid-cols-[38%_1fr]">
        {/* --- Left plate ------------------------------------------------- */}
        <div className="relative hidden overflow-hidden border-r border-[rgba(245,246,247,0.14)] lg:block">
          <img
            src="/uploads/car-mustang-h.jpg"
            alt=""
            className="h-full w-full object-cover object-[58%_50%] grayscale contrast-[1.15]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(225,6,0,0.42),rgba(8,9,11,0.55))] mix-blend-multiply"
          />
          <div aria-hidden="true" className="grid-fine absolute inset-0 opacity-25" />
          <p className="font-data absolute bottom-6 left-6 max-w-[24ch] text-[9px] uppercase leading-relaxed tracking-[0.22em] text-ink/75">
            Reference imagery · not portfolio work
          </p>
        </div>

        {/* --- Right block -------------------------------------------------- */}
        <div className="relative flex flex-col justify-center bg-livery px-6 py-24 text-white sm:px-10 lg:px-16">
          <div aria-hidden="true" className="grid-rule absolute inset-0 opacity-20" />

          <div className="relative">
            <motion.p
              className="font-data mb-8 flex items-center gap-3 text-[10px] uppercase tracking-[0.34em] text-white/80"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: duration.sectional, ease: ease.entrance, delay: 0.2 }}
            >
              <span aria-hidden="true" className="h-px w-10 bg-white/70" />
              00 / Starting grid
            </motion.p>

            <ClipReveal
              as="h1"
              lines={["Jai", "Karthik"]}
              delay={0.3}
              className="font-display uppercase leading-[0.8] tracking-[-0.045em]"
              // Sized against the right column (~62% of the viewport), not the
              // whole width — the full-width value ran "KARTHIK" off the edge.
              lineClassName="text-[clamp(44px,6.4vw,112px)]"
            />

            <motion.div
              className="mt-9 max-w-[46ch]"
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: duration.sectional, ease: ease.entrance, delay: 0.8 }}
            >
              <p className="font-data text-[clamp(11px,1.1vw,13px)] uppercase tracking-[0.3em] text-white">
                Frontend designer <span className="px-1 text-white/70">×</span> AI
              </p>
              <p className="mt-4 text-[clamp(15px,1.2vw,18px)] leading-[1.6] text-white/90">
                {site.tagline}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                <Magnetic>
                  <a
                    href="#work"
                    className="group inline-flex items-center gap-3 bg-carbon px-8 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink"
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
                  className="font-data border-b border-white/50 pb-1 text-[11px] uppercase tracking-[0.2em] text-white/85 transition-colors duration-200 hover:border-white hover:text-white"
                >
                  Get in touch
                </a>
              </div>
            </motion.div>
          </div>

          <p className="font-data absolute bottom-6 right-6 text-[10px] uppercase tracking-[0.24em] text-white/75">
            {site.based} · <SessionTimer />
          </p>
        </div>
      </div>

      {/* --- Marquee across the seam --------------------------------------- */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 overflow-hidden border-y border-[rgba(245,246,247,0.16)] bg-carbon"
      >
        <motion.div
          className="font-display flex w-max gap-10 whitespace-nowrap py-3 text-[clamp(16px,2vw,30px)] uppercase tracking-[-0.01em] text-ink/85"
          animate={reduced ? undefined : { x: ["0%", "-50%"] }}
          transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
        >
          {[...MARQUEE, ...MARQUEE].map((item, i) => (
            <span key={i} className="flex items-center gap-10">
              {item}
              <span className="h-2 w-2 shrink-0 rounded-full bg-livery" />
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
