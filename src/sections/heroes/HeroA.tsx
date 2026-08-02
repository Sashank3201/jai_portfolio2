import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { SessionTimer } from "../../components/telemetry/SessionClock";
import { Magnetic } from "../../components/ui/Magnetic";
import { site } from "../../content/site";
import { ClipReveal } from "../../motion/ClipReveal";
import { duration, ease } from "../../motion/tokens";
import { useReducedMotion } from "../../motion/useReducedMotion";

/**
 * VARIANT A — CINEMATIC.
 *
 * The photograph carries the frame; the type is a caption to it. Deliberately
 * the opposite bet from every hero built so far, which all made the name
 * enormous and left the background to fend for itself.
 *
 * The car is graded rather than dropped in raw: a cool shadow wash, a warm red
 * rim from the upper right, and a deep bottom gradient the copy can sit on.
 */
export function HeroA() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.14]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-carbon text-ink"
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 -z-20"
        style={reduced ? undefined : { y: imgY, scale: imgScale }}
      >
        {/* Cropped tight and graded down: at full frame the car's sponsor
            decals are legible words competing with the name. */}
        <img
          src="/uploads/car-porsche-h.jpg"
          alt=""
          className="h-full w-full scale-[1.35] object-cover object-[52%_58%] brightness-[0.72] contrast-[1.1]"
        />
      </motion.div>

      {/* Grade. Three passes: cool the shadows, throw a warm rim from the upper
          right, then seat the whole thing on a deep base for the copy. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_78%_18%,rgba(225,6,0,0.32)_0%,transparent_58%)] mix-blend-screen"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(200deg,rgba(6,10,24,0.55)_0%,transparent_45%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#08090b_4%,rgba(8,9,11,0.86)_26%,rgba(8,9,11,0.28)_58%,rgba(8,9,11,0.55)_100%)]"
      />
      <div aria-hidden="true" className="grain absolute inset-0 -z-10 opacity-45" />

      <motion.div
        className="rail relative w-full pb-24 pt-32"
        style={reduced ? undefined : { y: copyY }}
      >
        <motion.p
          className="font-data mb-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.34em] text-ink-dim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: duration.sectional, ease: ease.entrance, delay: 0.2 }}
        >
          <span aria-hidden="true" className="h-px w-10 bg-livery" />
          Portfolio / 2026
        </motion.p>

        {/* Moderate, not monumental — the image is the loud element here. */}
        <ClipReveal
          as="h1"
          lines={["Jai Karthik"]}
          delay={0.32}
          className="font-display uppercase leading-[0.88] tracking-[-0.035em]"
          lineClassName="text-[clamp(40px,7vw,120px)]"
        />

        <motion.div
          className="mt-7 flex flex-wrap items-end justify-between gap-x-12 gap-y-8"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.sectional, ease: ease.entrance, delay: 0.7 }}
        >
          <div className="max-w-[46ch]">
            <p className="font-data text-[clamp(11px,1.1vw,13px)] uppercase tracking-[0.3em] text-ink">
              Frontend designer <span className="px-1 text-ink-dim">×</span> AI
            </p>
            <p className="mt-4 text-[clamp(15px,1.2vw,18px)] leading-[1.65] text-[#C8CFD8]">
              {site.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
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
              className="font-data border-b border-[rgba(245,246,247,0.3)] pb-1 text-[11px] uppercase tracking-[0.2em] text-ink-dim transition-colors duration-200 hover:border-livery hover:text-ink"
            >
              Get in touch
            </a>
          </div>
        </motion.div>

        {/* Glass info bar. */}
        <motion.dl
          className="font-data mt-12 grid grid-cols-2 gap-px overflow-hidden border border-[rgba(245,246,247,0.14)] bg-[rgba(245,246,247,0.14)] text-[10px] uppercase tracking-[0.2em] sm:grid-cols-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: duration.sectional, ease: ease.entrance, delay: 0.95 }}
        >
          {[
            ["Discipline", "Interface · Frontend"],
            ["Focus", "Applied AI"],
            ["Based", site.based],
            ["Session", null],
          ].map(([label, value]) => (
            <div key={label} className="bg-[rgba(8,9,11,0.72)] px-5 py-4 backdrop-blur-md">
              <dt className="mb-2 text-[9px] tracking-[0.26em] text-ink-dim opacity-70">
                {label}
              </dt>
              <dd className="text-ink">{value ?? <SessionTimer />}</dd>
            </div>
          ))}
        </motion.dl>
      </motion.div>
    </section>
  );
}
