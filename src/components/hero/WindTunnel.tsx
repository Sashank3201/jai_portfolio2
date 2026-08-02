import { useEffect, useRef } from "react";
import { useReducedMotion } from "../../motion/useReducedMotion";
import {
  aerofoilOutline,
  defaultParams,
  isInsideBody,
  velocityAt,
  type FlowParams,
} from "./flow";

/** Live simulation state, published so the hero's telemetry can report it. */
export type TunnelState = { kmh: number; aoa: number };

type Props = {
  className?: string;
  /** Called ~4×/s with the current freestream. Lets the readout show the real
   *  numbers driving the canvas instead of decorative ones. */
  onState?: (state: TunnelState) => void;
};

const PARTICLES = 2200;
const TRAIL_ALPHA = 0.055; // lower = longer streaks
const WORLD_HALF_WIDTH = 5.2; // world units visible across the canvas
const MAX_DPR = 2;

/**
 * Hard ceiling on backing-store pixels.
 *
 * Capping DPR alone is not enough: at 2560×1440 with DPR 2 the buffer is
 * 5120×2880 ≈ 14.7M pixels, and the full-canvas trail wash runs over every one
 * of them every frame. That was slow enough to stall page load outright on the
 * ultrawide capture pass. Softness in a streak field is invisible; a dropped
 * frame rate is not.
 */
const MAX_PIXELS = 3_200_000;

/**
 * Particle lifetime in frames. It has to exceed the crossing time or streaks
 * die mid-flight and the field looks sparse: the world is 10.4 units wide and
 * the freestream covers ~2.6 units/s, so a full traverse is ~4s ≈ 240 frames.
 * Anything under that and the right-hand half of the canvas stays empty.
 */
const LIFETIME = 620;

/** Freestream at rest, and the range the pointer sweeps through. */
const BASE_SPEED = 2.6;
const BASE_KMH = 248;

/**
 * Wind tunnel.
 *
 * Particles are advected by the analytic potential-flow field in `./flow.ts`,
 * so the streamlines bending around the section and the acceleration over its
 * upper surface are real solutions rather than art direction. Colour maps
 * speed, which means the glow lands where the physics says the air is fastest.
 *
 * Three things keep it cheap:
 *  - trails come from washing the canvas with a translucent fill each frame,
 *    not from storing per-particle history;
 *  - the whole loop stops via IntersectionObserver the moment the hero leaves
 *    the viewport, because this page is long and a particle sim running behind
 *    the footer is a battery bug;
 *  - device pixel ratio is capped at 2.
 *
 * Under reduced motion it draws exactly one static frame of streamlines. Still
 * a real flow visualisation — simply not moving.
 */
export function WindTunnel({ className, onState }: Props) {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(onState);
  stateRef.current = onState;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let scale = 1;
    let originX = 0;
    let originY = 0;

    const params: FlowParams = { ...defaultParams, speed: BASE_SPEED };
    let targetAlpha = defaultParams.alpha;
    let targetSpeed = BASE_SPEED;

    // Flat arrays rather than objects: 1600 particles × 3 fields allocated once.
    const px = new Float32Array(PARTICLES);
    const py = new Float32Array(PARTICLES);
    const page = new Float32Array(PARTICLES);

    const toScreenX = (wx: number) => wx * scale + originX;
    const toScreenY = (wy: number) => -wy * scale + originY;

    function seed(i: number, anywhere: boolean) {
      const left = -WORLD_HALF_WIDTH;
      const spanY = (WORLD_HALF_WIDTH * height) / width;
      px[i] = anywhere
        ? left + Math.random() * WORLD_HALF_WIDTH * 2
        : left - Math.random() * 0.6;
      py[i] = (Math.random() * 2 - 1) * spanY;
      // Stagger initial ages so respawns never pulse in visible waves.
      page[i] = LIFETIME * (anywhere ? Math.random() : 1);
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      const area = Math.max(1, rect.width * rect.height);
      const dpr = Math.min(
        window.devicePixelRatio || 1,
        MAX_DPR,
        Math.sqrt(MAX_PIXELS / area)
      );
      width = Math.max(1, Math.round(rect.width * dpr));
      height = Math.max(1, Math.round(rect.height * dpr));
      canvas!.width = width;
      canvas!.height = height;

      scale = width / (WORLD_HALF_WIDTH * 2);
      // Section sits low and right — the copy occupies the upper-left, so this
      // puts the densest, fastest part of the field in the one region of the
      // frame nothing else is using.
      originX = width * 0.64;
      originY = height * 0.7;

      ctx!.fillStyle = "#08090b";
      ctx!.fillRect(0, 0, width, height);
      for (let i = 0; i < PARTICLES; i++) seed(i, true);
    }

    /** Livery red where the air is fastest, cool steel where it stalls.
     *  Normalised against the current freestream so the ramp keeps its meaning
     *  when the pointer changes speed. */
    function colour(speed: number, alpha: number): string {
      const t = Math.min(Math.max((speed / params.speed - 0.55) / 0.85, 0), 1);
      const r = Math.round(64 + t * 191);
      const g = Math.round(104 - t * 92);
      const b = Math.round(132 - t * 120);
      return `rgba(${r},${g},${b},${alpha})`;
    }

    function drawSection() {
      const pts = aerofoilOutline(params, 200);
      ctx!.beginPath();
      pts.forEach(([wx, wy], i) => {
        const sx = toScreenX(wx);
        const sy = toScreenY(wy);
        if (i === 0) ctx!.moveTo(sx, sy);
        else ctx!.lineTo(sx, sy);
      });
      ctx!.closePath();
      ctx!.fillStyle = "rgba(8,9,11,0.94)";
      ctx!.fill();
      ctx!.strokeStyle = "rgba(225,6,0,0.85)";
      ctx!.lineWidth = Math.max(1.5, scale * 0.011);
      ctx!.stroke();
    }

    function step(dt: number) {
      // Ease toward pointer targets so the field never snaps.
      params.alpha += (targetAlpha - params.alpha) * 0.05;
      params.speed += (targetSpeed - params.speed) * 0.05;

      const spanY = (WORLD_HALF_WIDTH * height) / width;
      ctx!.lineWidth = Math.max(1, scale * 0.005);

      for (let i = 0; i < PARTICLES; i++) {
        const x = px[i];
        const y = py[i];
        const [vx, vy] = velocityAt(x, y, params);
        const sp = Math.hypot(vx, vy);

        const nx = x + vx * dt;
        const ny = y + vy * dt;

        page[i] -= 1;
        const escaped =
          nx > WORLD_HALF_WIDTH ||
          Math.abs(ny) > spanY * 1.05 ||
          page[i] <= 0 ||
          isInsideBody(nx, ny, params);

        if (escaped) {
          seed(i, false);
          continue;
        }

        // Fade both ends of a particle's life so respawns never pop.
        const age = LIFETIME - page[i];
        const life = Math.min(1, age / 30) * Math.min(1, page[i] / 40);
        ctx!.strokeStyle = colour(sp, 0.62 * life);
        ctx!.beginPath();
        ctx!.moveTo(toScreenX(x), toScreenY(y));
        ctx!.lineTo(toScreenX(nx), toScreenY(ny));
        ctx!.stroke();

        px[i] = nx;
        py[i] = ny;
      }
    }

    let raf = 0;
    let last = 0;
    let running = false;
    let reportAt = 0;

    function frame(now: number) {
      if (!running) return;
      // Clamp dt so a backgrounded tab does not teleport every particle.
      const dt = Math.min((now - last) / 1000, 0.05) * 1.35;
      last = now;

      ctx!.fillStyle = `rgba(8,9,11,${TRAIL_ALPHA})`;
      ctx!.fillRect(0, 0, width, height);
      step(dt);
      drawSection();

      if (now - reportAt > 250) {
        reportAt = now;
        stateRef.current?.({
          kmh: Math.round((params.speed / BASE_SPEED) * BASE_KMH),
          aoa: +((params.alpha * 180) / Math.PI).toFixed(1),
        });
      }

      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduced) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    resize();

    if (reduced) {
      // One static frame: advect a fixed number of steps, then stop. The result
      // is a still streamline plot rather than an empty rectangle.
      for (let n = 0; n < 260; n++) step(0.02);
      drawSection();
      stateRef.current?.({
        kmh: BASE_KMH,
        aoa: +((params.alpha * 180) / Math.PI).toFixed(1),
      });
    }

    const onPointer = (e: PointerEvent) => {
      const rect = canvas!.getBoundingClientRect();
      const ny = (e.clientY - rect.top) / rect.height; // 0 top … 1 bottom
      const nx = (e.clientX - rect.left) / rect.width;
      // Pointer height sets incidence, pointer x sets freestream.
      targetAlpha = (0.5 - ny) * 0.42;
      targetSpeed = BASE_SPEED * (0.75 + nx * 0.7);
    };

    const onResize = () => {
      resize();
      if (reduced) {
        for (let n = 0; n < 260; n++) step(0.02);
        drawSection();
      }
    };

    // The loop only runs while the hero is actually on screen.
    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { threshold: 0 }
    );
    io.observe(canvas);

    window.addEventListener("resize", onResize);
    if (!reduced) window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      stop();
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-windtunnel={reduced ? "static" : "live"}
      className={className}
    />
  );
}
