import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { sessions } from "../../content/sessions";
import { useActiveSection } from "../../motion/useActiveSection";
import { duration, ease } from "../../motion/tokens";
import { useReducedMotion } from "../../motion/useReducedMotion";

const ids = sessions.map((s) => s.id);

/**
 * The timing tower — a live standings board for the page.
 *
 * Replaces the old four-segment ProgressRail. A rail told you how far down the
 * document you were, which the scrollbar already does; the tower tells you
 * which session you are in, which nothing else on the page did.
 *
 * The red position bar is a single element moved between rows by `layoutId`,
 * so it slides rather than cutting. On viewports too narrow for the tower it
 * degrades to a slim progress bar under the nav.
 */
export function TimingTower() {
  const active = useActiveSection(ids);

  return (
    <div
      aria-hidden="true"
      // No padding on the container. The label and every row carry their own
      // `pl-8` so they share one edge — previously the container was padded 32px
      // and the rows added another 16, leaving the "SESSION" label hanging left
      // of its own list.
      className="pointer-events-none fixed left-0 top-0 z-40 hidden h-screen w-[186px] flex-col justify-center lg:flex"
    >
      <p className="font-data mb-5 pl-8 text-[9px] uppercase tracking-[0.34em] text-fg-dim opacity-70">
        Session
      </p>

      <ul className="flex flex-col gap-px">
        {sessions.map((session) => {
          const isActive = session.id === active;
          return (
            <li key={session.id} className="relative">
              {isActive && (
                <motion.span
                  layoutId="tower-position"
                  className="absolute inset-y-0 left-0 w-[3px] bg-livery"
                  transition={{ duration: duration.standard, ease: ease.entrance }}
                />
              )}
              <div
                className="flex items-baseline gap-3 py-[7px] pl-8 transition-opacity duration-300"
                style={{ opacity: isActive ? 1 : 0.42 }}
              >
                <span
                  className={`font-tower text-[19px] leading-none ${
                    isActive ? "text-livery" : "text-fg-dim"
                  }`}
                >
                  {session.pos}
                </span>
                <span
                  className={`font-data text-[10px] uppercase tracking-[0.2em] ${
                    isActive ? "text-fg" : "text-fg-dim"
                  }`}
                >
                  {session.short}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <LapBar />
    </div>
  );
}

/** Total-distance readout under the tower. */
function LapBar() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.001,
  });
  const scaleY = reduced ? scrollYProgress : smooth;

  return (
    // pl-8 matches the rows above, so the track sits on the tower's one edge.
    <div className="mt-7 flex items-center gap-4 pl-8">
      <div className="relative h-[74px] w-[2px] overflow-hidden bg-rule">
        <motion.div
          className="absolute inset-x-0 top-0 h-full origin-top bg-livery"
          style={{ scaleY }}
        />
      </div>
      <LapCount progress={scaleY} />
    </div>
  );
}

function LapCount({ progress }: { progress: MotionValue<number> }) {
  const pct = useTransform(progress, (v) => `${Math.round(v * 100)}`);
  return (
    <div className="font-data text-[10px] uppercase leading-tight tracking-[0.2em] text-fg-dim">
      <motion.span className="block text-fg">{pct}</motion.span>
      <span className="opacity-60">% dist</span>
    </div>
  );
}

/** Narrow-viewport fallback: the tower collapses to a single progress bar. */
export function TowerBarMobile() {
  const { scrollYProgress } = useScroll();
  return (
    <div aria-hidden="true" className="h-[2px] w-full bg-rule lg:hidden">
      <motion.div
        className="h-full w-full origin-left bg-livery"
        style={{ scaleX: scrollYProgress }}
      />
    </div>
  );
}
