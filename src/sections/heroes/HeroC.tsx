import { motion } from "motion/react";
import { SessionTimer } from "../../components/telemetry/SessionClock";
import { Magnetic } from "../../components/ui/Magnetic";
import { site } from "../../content/site";
import { ClipReveal } from "../../motion/ClipReveal";
import { duration, ease } from "../../motion/tokens";
import { useReducedMotion } from "../../motion/useReducedMotion";

const disciplines = ["Interface Design", "Frontend Engineering", "Applied AI"];

/**
 * VARIANT C — LIQUID GRADIENT.
 *
 * The only option with no black in it. Four coloured blobs drift on long,
 * incommensurate cycles so the field never visibly loops, under heavy grain to
 * kill banding, with the copy on a frosted panel.
 *
 * Included as the deliberate opposite of everything built so far: every prior
 * hero was carbon plus one red accent, and "dark and minimal" may simply be the
 * wrong read of the brief.
 */
export function HeroC() {
  const reduced = useReducedMotion();

  const blob = (delay: number) =>
    reduced
      ? {}
      : {
          animate: { scale: [1, 1.18, 0.94, 1], x: [0, 40, -30, 0], y: [0, -34, 26, 0] },
          transition: {
            duration: 26 + delay * 7,
            repeat: Infinity,
            ease: "easeInOut" as const,
            delay,
          },
        };

  return (
    <section className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden bg-[#1a0207] text-ink">
      {/* Mesh field. Large, heavily blurred, on long cycles. */}
      <div aria-hidden="true" className="absolute inset-0 -z-20">
        <motion.div
          className="absolute -left-[10%] top-[-15%] h-[70vw] w-[70vw] rounded-full bg-[radial-gradient(circle,#E10600_0%,rgba(225,6,0,0)_66%)] blur-[70px]"
          {...blob(0)}
        />
        <motion.div
          className="absolute right-[-12%] top-[6%] h-[60vw] w-[60vw] rounded-full bg-[radial-gradient(circle,#7A0BC0_0%,rgba(122,11,192,0)_64%)] blur-[80px]"
          {...blob(1.4)}
        />
        <motion.div
          className="absolute bottom-[-22%] left-[16%] h-[64vw] w-[64vw] rounded-full bg-[radial-gradient(circle,#FF7A00_0%,rgba(255,122,0,0)_62%)] blur-[90px]"
          {...blob(2.6)}
        />
        <motion.div
          className="absolute bottom-[-10%] right-[8%] h-[48vw] w-[48vw] rounded-full bg-[radial-gradient(circle,#00B3FF_0%,rgba(0,179,255,0)_60%)] blur-[90px]"
          {...blob(3.8)}
        />
      </div>

      {/* Grain does the real work here — without it the blurs band badly. */}
      <div aria-hidden="true" className="grain absolute inset-0 -z-10 opacity-[0.9]" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(12,2,6,0.62)_0%,rgba(12,2,6,0.2)_38%,rgba(12,2,6,0.72)_100%)]"
      />

      <div className="rail relative w-full py-24">
        <div className="max-w-[62rem] border border-white/15 bg-white/[0.07] p-8 backdrop-blur-2xl sm:p-12">
          <motion.p
            className="font-data mb-7 flex items-center gap-3 text-[10px] uppercase tracking-[0.34em] text-white/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: duration.sectional, ease: ease.entrance, delay: 0.2 }}
          >
            <span aria-hidden="true" className="h-px w-10 bg-white/60" />
            Portfolio / 2026
          </motion.p>

          <ClipReveal
            as="h1"
            lines={["Jai", "Karthik"]}
            delay={0.3}
            className="font-display uppercase leading-[0.84] tracking-[-0.04em]"
            lineClassName="text-[clamp(44px,8.6vw,150px)]"
          />

          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: duration.sectional, ease: ease.entrance, delay: 0.8 }}
          >
            <p className="font-data mt-7 text-[clamp(11px,1.1vw,13px)] uppercase tracking-[0.3em] text-white">
              Frontend designer <span className="px-1 text-white/60">×</span> AI
            </p>
            <p className="mt-4 max-w-[48ch] text-[clamp(15px,1.2vw,18px)] leading-[1.65] text-white/85">
              {site.tagline}
            </p>

            <ul className="font-data mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[10px] uppercase tracking-[0.2em] text-white/75">
              {disciplines.map((d, i) => (
                <li key={d} className="flex items-baseline gap-2.5">
                  <span className="font-tower text-[14px] text-white">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {d}
                </li>
              ))}
            </ul>

            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Magnetic>
                <a
                  href="#work"
                  className="group inline-flex items-center gap-3 bg-white px-8 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#1a0207]"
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
                className="font-data border-b border-white/40 pb-1 text-[11px] uppercase tracking-[0.2em] text-white/80 transition-colors duration-200 hover:border-white hover:text-white"
              >
                Get in touch
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="rail font-data pointer-events-none absolute inset-x-0 bottom-7 flex items-end justify-between text-[10px] uppercase tracking-[0.28em] text-white/70">
        <span>Scroll</span>
        <span className="tabular-nums text-white">
          {site.based} · <SessionTimer />
        </span>
      </div>
    </section>
  );
}
