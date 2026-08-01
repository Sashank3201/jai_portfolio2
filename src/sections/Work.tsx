import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { BlueprintCover } from "../components/ui/BlueprintCover";
import { work, type WorkItem } from "../content/work";
import { ClipReveal } from "../motion/ClipReveal";
import { Reveal } from "../motion/Reveal";
import { duration, ease, pin } from "../motion/tokens";
import { useMediaQuery } from "../motion/useMediaQuery";
import { useReducedMotion } from "../motion/useReducedMotion";

// Ringed so the hard compound (#F5F6F7) stays visible against the paper world.
const COMPOUND_CLASS: Record<WorkItem["compound"], string> = {
  soft: "bg-soft ring-1 ring-fg/20",
  medium: "bg-medium ring-1 ring-fg/20",
  hard: "bg-hard ring-1 ring-fg/45",
  inter: "bg-inter ring-1 ring-fg/20",
  wet: "bg-wet ring-1 ring-fg/20",
};

/**
 * Race — the pinned set-piece.
 *
 * The section holds still while the field travels past horizontally, driven by
 * vertical scroll. Its height is *computed* from the measured travel distance
 * rather than guessed at `300vh`, so the rail always finishes exactly as the
 * pin releases — no dead scroll at either end, at any viewport width.
 *
 * Below `lg`, and under reduced motion, it degrades to a plain vertical grid.
 * Hijacking scroll direction on a phone is a bad trade, and doing it to someone
 * who asked for less motion is worse.
 */
export function Work() {
  const reduced = useReducedMotion();
  const wide = useMediaQuery("(min-width: 1024px)");
  const pinned = wide && !reduced;

  return pinned ? <WorkPinned /> : <WorkStacked />;
}

function WorkHeader({ className }: { className?: string }) {
  return (
    <div className={className}>
      <Reveal>
        <p className="font-data mb-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-livery">
          <span aria-hidden="true" className="h-px w-10 bg-livery" />
          03 — Race
        </p>
      </Reveal>
      <ClipReveal
        lines={["Selected", "work"]}
        className="font-display uppercase leading-[0.86] tracking-[-0.035em]"
        lineClassName="text-[clamp(46px,7.2vw,116px)]"
      />
    </div>
  );
}

function WorkPinned() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () =>
      setTravel(Math.max(0, track.scrollWidth - window.innerWidth + 96));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const raw = useTransform(scrollYProgress, [0, 1], [0, -travel]);
  const x = useSpring(raw, pin);

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative scroll-mt-24"
      // The pin lasts exactly as long as the horizontal travel needs.
      style={{ height: `calc(100vh + ${travel}px)` }}
    >
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="px-5 pb-10 sm:px-8 lg:pl-[210px] lg:pr-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <WorkHeader />
            <Reveal delay={0.12}>
              <p className="font-data max-w-[26ch] text-[10px] uppercase leading-relaxed tracking-[0.18em] text-fg-dim">
                Concept studies. Covers are generated section drawings, seeded
                per project.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="relative">
          <motion.div
            ref={trackRef}
            style={{ x }}
            className="flex w-max gap-8 px-5 sm:px-8 lg:pl-[210px] lg:pr-16"
          >
            {work.map((item) => (
              <WorkCard key={item.slug} item={item} className="w-[min(74vw,560px)]" />
            ))}
            <EndCard />
          </motion.div>

          {/* Cards travelling left would otherwise slide under the timing
              tower and turn its session list into noise. Fading them out
              across the tower's gutter makes the exit deliberate — a card
              leaves the rail rather than colliding with the chrome. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-[190px] bg-[linear-gradient(to_right,var(--color-bg)_38%,transparent)] lg:block"
          />
        </div>
      </div>
    </section>
  );
}

function WorkStacked() {
  return (
    <section
      id="work"
      className="relative scroll-mt-24 px-5 py-24 sm:px-8 lg:pl-[210px] lg:pr-16"
    >
      <div className="mx-auto max-w-[1560px]">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <WorkHeader />
          <Reveal delay={0.12}>
            <p className="font-data max-w-[26ch] text-[10px] uppercase leading-relaxed tracking-[0.18em] text-fg-dim">
              Concept studies. Covers are generated section drawings, seeded per
              project.
            </p>
          </Reveal>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          {work.map((item, i) => (
            <Reveal key={item.slug} delay={i * 0.1}>
              <WorkCard item={item} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkCard({ item, className }: { item: WorkItem; className?: string }) {
  const reduced = useReducedMotion();

  return (
    <motion.article
      className={`group relative shrink-0 ${className ?? ""}`}
      initial="rest"
      whileHover={reduced ? undefined : "hover"}
      whileFocus={reduced ? undefined : "hover"}
      animate="rest"
    >
      <div className="hairline shadow-panel relative overflow-hidden bg-panel">
        {/* Cover ------------------------------------------------------- */}
        <div className="relative aspect-[16/10] overflow-hidden bg-bg-2 text-fg">
          {item.cover.kind === "blueprint" ? (
            <motion.div
              className="h-full w-full"
              variants={{ rest: { scale: 1 }, hover: { scale: 1.04 } }}
              transition={{ duration: duration.standard, ease: ease.entrance }}
            >
              <BlueprintCover
                seed={item.cover.seed}
                compound={item.compound}
                index={item.index}
                title={item.title}
                className="h-full w-full"
              />
            </motion.div>
          ) : (
            <motion.img
              src={item.cover.src}
              alt={item.cover.alt}
              width={item.cover.w}
              height={item.cover.h}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
              variants={{ rest: { scale: 1 }, hover: { scale: 1.04 } }}
              transition={{ duration: duration.standard, ease: ease.entrance }}
            />
          )}

          {/* Telemetry wipe — sweeps across on hover. */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 origin-left bg-[linear-gradient(90deg,transparent,rgba(225,6,0,0.14),transparent)]"
            variants={{ rest: { x: "-100%" }, hover: { x: "100%" } }}
            transition={{ duration: duration.sectional, ease: ease.entrance }}
          />

          <span className="font-data absolute left-0 top-0 flex items-center gap-2 bg-bg/85 px-2.5 py-1.5 text-[9px] uppercase tracking-[0.2em] text-fg backdrop-blur-sm">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${COMPOUND_CLASS[item.compound]}`}
            />
            {item.compound}
          </span>
          <span className="font-data absolute right-0 top-0 bg-livery px-2.5 py-1.5 text-[9px] uppercase tracking-[0.2em] text-white">
            Concept
          </span>
        </div>

        {/* Body -------------------------------------------------------- */}
        <div className="p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-[clamp(20px,1.9vw,28px)] uppercase leading-tight tracking-[-0.02em] text-fg">
              {item.title}
            </h3>
            <span className="font-tower text-[26px] leading-none text-fg-dim">
              {item.index}
            </span>
          </div>
          <p className="font-data mt-2.5 text-[10px] uppercase tracking-[0.2em] text-livery">
            {item.category} <span className="px-1 text-fg-dim opacity-50">/</span>{" "}
            <span className="text-fg-dim">{item.year}</span>
          </p>
          <p className="mt-4 max-w-[46ch] text-[15px] leading-[1.7] text-fg-dim">
            {item.summary}
          </p>
        </div>
      </div>

      {/* Border trace — a single stroke drawn around the perimeter. */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        {/* Motion's own `pathLength` rather than hand-rolled
            dasharray/dashoffset: Motion sets all three internally and
            normalises the path, which is what stops a stray dash showing at
            rest when the viewBox is scaled non-uniformly. */}
        <motion.rect
          x="0.35"
          y="0.35"
          width="99.3"
          height="99.3"
          fill="none"
          stroke="#E10600"
          strokeWidth="0.7"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          variants={{ rest: { pathLength: 0 }, hover: { pathLength: 1 } }}
          transition={{ duration: duration.sectional, ease: ease.entrance }}
        />
      </svg>
    </motion.article>
  );
}

/** Closes the rail so the last card is not left hanging in dead space. */
function EndCard() {
  return (
    <div className="flex w-[min(60vw,380px)] shrink-0 flex-col justify-center gap-5 pl-2">
      <span aria-hidden="true" className="checkers h-8 w-24 opacity-25" />
      <p className="font-display text-[clamp(24px,2.6vw,38px)] uppercase leading-[0.95] tracking-[-0.02em] text-fg">
        Real case
        <br />
        studies next
      </p>
      <p className="max-w-[34ch] text-[14px] leading-[1.7] text-fg-dim">
        These four are concept studies. Swap in real projects from{" "}
        <code className="font-data text-[13px] text-livery">content/work.ts</code> — one
        array entry each, no markup changes.
      </p>
      <a
        href="#contact"
        className="font-data self-start border-b border-rule pb-1 text-[11px] uppercase tracking-[0.2em] text-fg-dim transition-colors duration-200 hover:border-livery hover:text-fg focus-visible:text-fg"
      >
        Start a project
      </a>
    </div>
  );
}
