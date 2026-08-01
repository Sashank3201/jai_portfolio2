import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { Readout } from "../components/telemetry/Readout";
import { LocalClock, SessionTimer } from "../components/telemetry/SessionClock";
import { Magnetic } from "../components/ui/Magnetic";
import { site } from "../content/site";
import { ClipReveal } from "../motion/ClipReveal";
import { Reveal } from "../motion/Reveal";
import { duration, ease, traceDraw } from "../motion/tokens";
import { useReducedMotion } from "../motion/useReducedMotion";

const disciplines = [
  { n: "01", label: "Interface Design" },
  { n: "02", label: "Frontend Engineering" },
  { n: "03", label: "Applied AI" },
];

export function Hero() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // The hero recedes as you leave it — the page moves past the grid rather than
  // the grid merely scrolling away.
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "26%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.18]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-16%"]);
  const contentFade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative isolate min-h-[100svh] overflow-hidden bg-carbon text-ink"
    >
      {/* Plane 0 — atmosphere. Duotone, so the photograph joins the palette
          instead of sitting on top of it. */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={reduced ? undefined : { y: bgY, scale: bgScale }}
      >
        <div className="absolute inset-0 bg-[linear-gradient(120deg,#08090B_26%,#A30400_90%,#E10600_114%)]" />
        {/* Not car-ferrari-h.jpg: that file carries another designer's
            watermark ("Chris Paul Design") across the middle of the frame, and
            it was legible behind the hero type. It stays on disk, unused. */}
        {/* Blurred and held well back. At full clarity the car's sponsor
            decals — Microsoft, TeamViewer, PETRONAS — read as legible words
            behind the name, which is someone else's branding competing with
            the only word on the page that matters. */}
        <img
          src="/uploads/car-porsche-h.jpg"
          alt=""
          className="absolute inset-0 h-full w-full scale-110 object-cover opacity-[0.22] blur-[3px] mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-[radial-gradient(120%_86%_at_74%_18%,rgba(225,6,0,0.22)_0%,transparent_56%),radial-gradient(90%_70%_at_12%_88%,rgba(0,224,164,0.07)_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,9,11,0.82),rgba(8,9,11,0.55)_40%,#08090B)]" />
      </motion.div>

      {/* Plane 1 — the 46px grid, the one thread kept from the incumbent. */}
      <div aria-hidden="true" className="grid-rule absolute inset-0 -z-10 opacity-70" />
      <div aria-hidden="true" className="grain absolute inset-0 -z-10 opacity-60" />

      <motion.div
        className="relative mx-auto flex min-h-[100svh] max-w-[1560px] flex-col justify-center px-5 pb-32 pt-24 sm:px-8 lg:pl-[210px] lg:pr-16"
        style={reduced ? undefined : { y: contentY, opacity: contentFade }}
      >
        {/* The name runs the full width. Boxed into a column beside the figure
            it overflowed at every viewport above ~1200px — "KARTHIK" in Archivo
            at wdth 125 / wght 800 is simply wider than half a page. */}
        <Reveal className="mb-6 flex items-center gap-4">
          <span aria-hidden="true" className="relative flex h-[10px] w-[10px]">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-livery opacity-60" />
            <span className="relative inline-flex h-[10px] w-[10px] rounded-full bg-livery" />
          </span>
          <span className="font-data text-[11px] uppercase tracking-[0.34em] text-livery">
            00 — Starting Grid
          </span>
        </Reveal>

        <ClipReveal
          as="h1"
          lines={["Jai", "Karthik"]}
          delay={0.06}
          accentLast
          // Right padding reserves the figure's column: the h1 is full-width,
          // so without it "KARTHIK" runs underneath the drawing above ~1300px.
          className="font-display uppercase leading-[0.85] tracking-[-0.035em] lg:pr-[330px]"
          lineClassName="text-[clamp(50px,9.4vw,134px)]"
        />

        {/* The figure is positioned, not placed in flow. As a grid column it
            set the row height, pushed the section past 100svh, and shoved the
            timing bar below the fold — so the only genuinely live values on the
            page were the one thing nobody ever saw. */}
        <BlueprintFigure progress={scrollYProgress} reduced={reduced} />

        <div className="mt-9 lg:pr-[340px]">
          <div>
            <Reveal delay={0.3} className="max-w-[52ch]">
              <p className="font-data text-[clamp(12px,1.4vw,15px)] uppercase tracking-[0.3em] text-ink">
                Frontend Designer <span className="px-1 text-livery">×</span> AI
              </p>
              <p className="mt-5 max-w-[46ch] text-[clamp(15px,1.25vw,18px)] leading-[1.7] text-ink-dim">
                {site.tagline}
              </p>
            </Reveal>

            <Reveal delay={0.4} className="mt-9 flex flex-wrap gap-2">
              {disciplines.map((d) => (
                <span
                  key={d.n}
                  className="font-data border border-[rgba(245,246,247,0.16)] bg-[rgba(245,246,247,0.04)] px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-ink-dim backdrop-blur-sm"
                >
                  <span className="text-livery">{d.n}</span>
                  <span className="px-2 opacity-40">/</span>
                  {d.label}
                </span>
              ))}
            </Reveal>

            <Reveal delay={0.5} className="mt-11 flex flex-wrap items-center gap-7">
              <Magnetic>
                <a
                  href="#work"
                  className="group inline-flex items-center gap-3 bg-ink px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-carbon"
                >
                  See the race
                  <span
                    aria-hidden="true"
                    className="font-data inline-block transition-transform duration-200 group-hover:translate-x-1"
                  >
                    ▸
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
          </div>
        </div>

      </motion.div>

      {/* --- Timing bar, pinned to the foot of the grid ------------------
          Anchored to the hero's bottom edge rather than sitting in the flow:
          in the flow it pushed the figure past the fold and then fell below it
          itself, so the one cluster of genuinely live values on the page was
          the only thing nobody saw. Every value here is real. */}
      <div className="absolute inset-x-0 bottom-0 z-[2] border-t border-[rgba(245,246,247,0.14)] bg-[rgba(8,9,11,0.55)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[1560px] flex-wrap items-center gap-x-10 gap-y-4 px-5 py-4 sm:px-8 lg:pl-[210px] lg:pr-16">
          <Readout label="Session">
            <SessionTimer />
          </Readout>
          <Readout label="Local">
            <LocalClock />
          </Readout>
          <Readout label="Based" className="hidden sm:flex">
            {site.based}
          </Readout>
          <Readout label="Status" accent className="hidden md:flex">
            {site.availability}
          </Readout>
          <ScrollCue reduced={reduced} />
        </div>
      </div>
    </section>
  );
}

/**
 * The set-piece: the technical drawing assembles itself as you scroll.
 *
 * This stands in for a frame-by-frame scrubbed image sequence. There is no
 * frame sequence on disk, and rendering dozens of fake frames to simulate one
 * would be more machinery for a worse result — here the real artwork is wiped
 * in from below while construction linework draws over it via
 * stroke-dashoffset, both scrubbed by the same scroll progress.
 */
function BlueprintFigure({
  progress,
  reduced,
}: {
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  // The construction linework draws on scroll; the drawing itself wipes in on
  // mount. Scrubbing the wipe too meant the figure sat two-thirds empty for
  // anyone who never scrolled — which is most of the people who see a hero.
  const draw = useTransform(progress, [0.02, 0.4], [0, 1], { clamp: true });
  const figureY = useTransform(progress, [0, 1], ["0%", "-8%"]);

  return (
    <motion.figure
      className="absolute right-16 top-1/2 hidden h-[min(52svh,440px)] -translate-y-1/2 lg:block"
      style={reduced ? undefined : { y: figureY }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: duration.setPiece, ease: ease.entrance, delay: 0.35 }}
    >
      {/* Frame matches the drawing's own 736×1307 proportion, so the artwork
          fills it instead of floating in a tall empty box. Height-driven, so it
          can never be the thing that makes the hero taller than the viewport. */}
      <div className="relative h-full aspect-[9/14] border border-[rgba(245,246,247,0.18)] bg-[rgba(8,9,11,0.5)] backdrop-blur-sm">
        <div aria-hidden="true" className="grid-fine absolute inset-0 opacity-50" />

        <motion.img
          src="/uploads/pasted-1784785851193-0.png"
          alt="Technical drawing of a Formula 1 car, side elevation"
          decoding="async"
          className="absolute inset-0 h-full w-full object-contain p-3 opacity-90 mix-blend-screen"
          initial={reduced ? { clipPath: "inset(0% 0% 0% 0%)" } : { clipPath: "inset(0% 0% 100% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          transition={{
            duration: reduced ? 0 : duration.setPiece * 1.3,
            ease: ease.entrance,
            delay: reduced ? 0 : 0.5,
          }}
        />

        {/* Construction overlay — drawn, not decorative. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 300 400"
          className="absolute inset-0 h-full w-full text-ink"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.8"
        >
          {/* pathLength is Motion's own SVG draw primitive — it manages
              dasharray and dashoffset together, so nothing shows before the
              scrub begins. */}
          <motion.line
            x1="20"
            y1="200"
            x2="280"
            y2="200"
            opacity="0.45"
            style={reduced ? undefined : { pathLength: draw }}
          />
          <motion.line
            x1="150"
            y1="24"
            x2="150"
            y2="376"
            opacity="0.45"
            style={reduced ? undefined : { pathLength: draw }}
          />
          <motion.circle
            cx="150"
            cy="200"
            r="88"
            opacity="0.35"
            style={reduced ? undefined : { pathLength: draw }}
          />
          <motion.rect
            x="34"
            y="34"
            width="232"
            height="332"
            stroke="#E10600"
            opacity="0.75"
            style={reduced ? undefined : { pathLength: draw }}
          />
        </svg>

        <span className="font-data absolute left-0 top-0 bg-livery px-2 py-1 text-[9px] tracking-[0.2em] text-white">
          FIG.00
        </span>
        <span className="font-data absolute bottom-2 right-2 text-[9px] tracking-[0.2em] text-ink-dim">
          SCALE 1:12
        </span>
      </div>
      <figcaption className="font-data mt-3 text-[9px] uppercase tracking-[0.2em] text-ink-dim opacity-70">
        Reference drawing — atmosphere, not portfolio work
      </figcaption>
    </motion.figure>
  );
}

function ScrollCue({ reduced }: { reduced: boolean }) {
  if (reduced) return null;
  return (
    <div aria-hidden="true" className="ml-auto flex items-center gap-3">
      <span className="font-data text-[9px] uppercase tracking-[0.28em] text-ink-dim">
        Formation lap
      </span>
      <span className="relative block h-6 w-px overflow-hidden bg-[rgba(245,246,247,0.24)]">
        <motion.span
          className="absolute inset-x-0 top-0 block h-1/2 bg-livery"
          animate={{ y: ["-100%", "200%"] }}
          transition={{ duration: traceDraw * 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
      </span>
    </div>
  );
}
