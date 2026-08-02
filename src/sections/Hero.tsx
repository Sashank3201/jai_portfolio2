import { motion } from "motion/react";
import { site } from "../content/site";
import { duration, ease } from "../motion/tokens";
import { useReducedMotion } from "../motion/useReducedMotion";

/**
 * Quiet hero.
 *
 * The six before this were posters — the name at 200px in all-caps, filling the
 * screen. This sets it at 56–76px in sentence case, which is roughly what
 * Linear and Stripe do, and lets the page start doing its job in the first
 * screen instead of just announcing itself.
 *
 * Everything that shouted is gone: no full-bleed photography, no animated
 * canvas, no timing chrome. One soft red bloom behind the type is the whole
 * background.
 */
export function Hero() {
  const reduced = useReducedMotion();

  const rise = (delay: number) => ({
    initial: reduced ? { opacity: 0 } : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduced ? 0.2 : duration.sectional,
      ease: ease.entrance,
      delay: reduced ? 0 : delay,
    },
  });

  return (
    <section className="relative isolate overflow-hidden pb-28 pt-36 sm:pt-44">
      {/* One bloom, low opacity, used once on the page. */}
      <div aria-hidden="true" className="bloom pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px]" />
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 -z-10 opacity-60" />

      <div className="page">
        <motion.div
          {...rise(0.05)}
          className="inline-flex items-center gap-2.5 rounded-[--radius-pill] border border-line bg-surface/80 py-1.5 pl-2 pr-3.5 backdrop-blur"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-positive opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-positive" />
          </span>
          <span className="label !text-[11px] normal-case tracking-normal text-dim">
            {site.status}
          </span>
        </motion.div>

        <motion.h1
          {...rise(0.12)}
          className="mt-7 max-w-[19ch] text-[clamp(38px,5.4vw,72px)] font-semibold text-fg"
        >
          {site.name}
          <span className="block text-muted">{site.role}</span>
        </motion.h1>

        <motion.p
          {...rise(0.2)}
          className="mt-7 max-w-[54ch] text-[17px] leading-[1.65] text-dim sm:text-[18px]"
        >
          {site.intro}
        </motion.p>

        <motion.div {...rise(0.28)} className="mt-10 flex flex-wrap items-center gap-3">
          <a
            href="#contact"
            className="group inline-flex items-center gap-2 rounded-lg bg-white px-4.5 py-2.5 text-[14px] font-medium text-bg transition-opacity duration-200 hover:opacity-90"
          >
            Get in touch
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </a>
          <a
            href="#craft"
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4.5 py-2.5 text-[14px] font-medium text-fg transition-colors duration-200 hover:border-muted"
          >
            What I do
          </a>
        </motion.div>

        <motion.p {...rise(0.36)} className="label mt-12 text-muted">
          {site.based}
        </motion.p>
      </div>
    </section>
  );
}
