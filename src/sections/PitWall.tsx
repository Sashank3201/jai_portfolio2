import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { SectionHead } from "../components/ui/SectionHead";
import { process } from "../content/site";
import { Reveal } from "../motion/Reveal";
import { useReducedMotion } from "../motion/useReducedMotion";

/**
 * Pit Wall — how the work actually happens.
 *
 * One of three acts added because they can be written honestly with no shipped
 * portfolio: this is process, not case studies, so it claims nothing about
 * clients or outcomes.
 *
 * The spine is scroll-linked rather than reveal-triggered — it draws in step
 * with the reader instead of firing once and sitting still, which is what makes
 * a numbered list feel like a route rather than a bullet list.
 */
export function PitWall() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    // Starts drawing as the list enters and completes before it leaves, so the
    // spine is never still while steps are still arriving.
    offset: ["start 78%", "end 45%"],
  });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="process"
      className="rail relative scroll-mt-24 py-24 sm:py-28"
    >
      <SectionHead
        id="process"
        lines={["How I", "work"]}
        aside={
          <p className="font-data max-w-[30ch] text-[10px] uppercase leading-relaxed tracking-[0.18em] text-fg-dim">
            Four steps. The third is where most of the decisions actually get
            made.
          </p>
        }
        className="mb-14"
      />

      <div ref={ref} className="relative">
        {/* Spine. Track plus a scroll-drawn fill.
            2px, not 1px: at a hairline the red fill was measurably drawing —
            scaleY 0.42 — and still invisible on screen. A progress indicator
            nobody can see is not one. */}
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-[15px] top-2 w-[2px] bg-rule sm:left-[19px]"
        >
          <motion.div
            className="h-full w-full origin-top bg-livery"
            style={reduced ? { transform: "scaleY(1)" } : { scaleY }}
          />
        </div>

        <ol className="space-y-12 sm:space-y-14">
          {process.map((step, i) => (
            <li key={step.n}>
              <Reveal delay={i * 0.06}>
                <div className="grid grid-cols-[32px_minmax(0,1fr)] gap-x-6 sm:grid-cols-[40px_minmax(0,1fr)] sm:gap-x-8">
                  {/* Node sits on the spine. */}
                  <span className="relative z-[1] mt-0.5 grid h-8 w-8 place-items-center rounded-full border border-rule bg-bg sm:h-10 sm:w-10">
                    <span className="font-tower text-[13px] text-fg sm:text-[15px]">
                      {step.n}
                    </span>
                  </span>

                  <div className="pb-1">
                    <h3 className="font-display text-[clamp(20px,2.3vw,30px)] uppercase leading-tight tracking-[-0.02em] text-fg">
                      {step.title}
                    </h3>
                    <p className="mt-3 max-w-[58ch] text-[15px] leading-[1.7] text-fg-dim">
                      {step.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
