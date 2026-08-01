import { motion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useMemo } from "react";
import { useReducedMotion } from "../../motion/useReducedMotion";

const VB_W = 54;
const VB_H = 1000;

/**
 * Builds a deterministic telemetry-style trace: long smooth arcs (straights)
 * punctuated by sharp deviations (braking zones). Generated once, not sampled
 * per frame — the previous build's spec called for "scroll-velocity tinting"
 * and never shipped it, largely because sampling velocity into a live polyline
 * means React state on every frame.
 */
function buildTrace(): string {
  const points: Array<[number, number]> = [];
  const mid = VB_W / 2;
  let phase = 0;

  for (let y = 0; y <= VB_H; y += 10) {
    phase += 0.06;
    // Two incommensurate sines give a non-repeating ribbon; the third term
    // adds the occasional hard corner.
    const base = Math.sin(phase) * 7 + Math.sin(phase * 0.37) * 5;
    const corner = Math.sin(phase * 2.7) > 0.93 ? 9 : 0;
    points.push([mid + base + corner, y]);
  }

  return points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)} ${y}`)
    .join("");
}

/**
 * Right-edge speed trace. Draws itself as you scroll and shifts from livery red
 * toward DRS green the faster you go — the trace is the only element on the
 * page that reacts to scroll *velocity* rather than position.
 *
 * Drawn with stroke-dashoffset over a fixed path rather than by appending live
 * samples, so it costs one composited property and zero re-renders.
 */
export function SpeedTrace() {
  const reduced = useReducedMotion();
  const path = useMemo(buildTrace, []);
  const { scrollY, scrollYProgress } = useScroll();

  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, { stiffness: 90, damping: 34 });
  const heat = useTransform(smoothVelocity, (v) => Math.min(Math.abs(v) / 2600, 1));

  const stroke = useTransform(heat, [0, 1], ["#E10600", "#00E0A4"]);
  const glow = useTransform(heat, [0, 1], [0.35, 1]);
  const width = useTransform(heat, [0, 1], [1.6, 3.4]);

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed right-0 top-0 z-40 hidden h-screen w-[54px] items-center justify-center md:flex"
    >
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        {/* Ghost of the full lap, so the drawn portion reads as progress. */}
        <path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className="text-fg-dim"
          opacity="0.16"
        />
        {/* pathLength driven straight from scroll progress: Motion owns the
            dasharray/dashoffset pair, so the trace is genuinely undrawn at the
            top of the page rather than showing a stray leading dash. */}
        <motion.path
          d={path}
          fill="none"
          strokeLinecap="round"
          style={{
            stroke,
            strokeWidth: width,
            pathLength: scrollYProgress,
            opacity: glow,
          }}
        />
      </svg>
    </div>
  );
}
