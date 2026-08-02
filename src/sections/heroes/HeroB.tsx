import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { SessionTimer } from "../../components/telemetry/SessionClock";
import { Magnetic } from "../../components/ui/Magnetic";
import { site } from "../../content/site";
import { ClipReveal } from "../../motion/ClipReveal";
import { duration, ease, magnetic } from "../../motion/tokens";
import { useReducedMotion } from "../../motion/useReducedMotion";

/**
 * VARIANT B — DEPTH COLLAGE.
 *
 * Five planes at different parallax rates, driven by the pointer. The name is
 * threaded *between* them — the roundel and one glass card sit in front of it —
 * which is the thing none of the previous heroes did: give the composition
 * actual depth rather than layering flat washes behind flat type.
 */
export function HeroB() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, magnetic);
  const sy = useSpring(my, magnetic);

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      mx.set((e.clientX - r.left) / r.width - 0.5);
      my.set((e.clientY - r.top) / r.height - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my, reduced]);

  /** Plane offset helper — depth is just how far a layer travels. */
  const plane = (rate: number) => ({
    x: useTransform(sx, (v) => v * rate),
    y: useTransform(sy, (v) => v * rate * 0.6),
  });

  const far = plane(-26);
  const mid = plane(-52);
  const near = plane(-88);
  const front = plane(-130);

  return (
    <section
      ref={ref}
      className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden bg-carbon text-ink"
    >
      {/* Plane 1 — blurred car, furthest back. */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 -z-30 scale-110"
        style={reduced ? undefined : far}
      >
        <img
          src="/uploads/car-white-h.jpg"
          alt=""
          className="h-full w-full object-cover opacity-30 blur-[6px]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(8,9,11,0.86),rgba(8,9,11,0.6)_50%,rgba(163,4,0,0.4))]" />
      </motion.div>

      {/* Plane 2 — oversized roundel carrying the race number. */}
      <motion.div
        aria-hidden="true"
        className="absolute right-[6%] top-1/2 -z-20 -translate-y-1/2"
        style={reduced ? undefined : mid}
      >
        <div className="relative grid h-[min(58vw,620px)] w-[min(58vw,620px)] place-items-center rounded-full border border-[rgba(225,6,0,0.4)] bg-[radial-gradient(circle_at_35%_30%,rgba(225,6,0,0.5),rgba(163,4,0,0.12)_58%,transparent_72%)]">
          <span className="font-tower text-[min(30vw,300px)] leading-none text-[rgba(245,246,247,0.07)]">
            01
          </span>
        </div>
      </motion.div>

      {/* Plane 3 — blueprint sheet, tilted. */}
      <motion.figure
        aria-hidden="true"
        className="absolute bottom-[8%] left-[1.5%] -z-20 hidden w-[min(15vw,190px)] rotate-[-7deg] xl:block"
        style={reduced ? undefined : mid}
      >
        <div className="hairline relative aspect-[9/14] overflow-hidden bg-[rgba(8,9,11,0.7)] shadow-panel">
          <img
            src="/uploads/pasted-1784785851193-0.png"
            alt=""
            className="h-full w-full object-contain p-2 opacity-80 mix-blend-screen"
          />
          <div className="grid-fine absolute inset-0 opacity-40" />
        </div>
      </motion.figure>

      <div aria-hidden="true" className="grid-rule absolute inset-0 -z-10 opacity-30" />
      <div aria-hidden="true" className="grain absolute inset-0 -z-10 opacity-40" />

      {/* Plane 4 — the name. */}
      <motion.div className="rail relative w-full py-24" style={reduced ? undefined : near}>
        <motion.p
          className="font-data mb-7 flex items-center gap-3 text-[10px] uppercase tracking-[0.34em] text-ink-dim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: duration.sectional, ease: ease.entrance, delay: 0.2 }}
        >
          <span aria-hidden="true" className="h-px w-10 bg-livery" />
          Starting grid / 2026
        </motion.p>

        <ClipReveal
          as="h1"
          lines={["Jai", "Karthik"]}
          delay={0.3}
          className="font-display uppercase leading-[0.84] tracking-[-0.04em] [text-shadow:0_18px_60px_rgba(0,0,0,0.6)]"
          lineClassName="text-[clamp(48px,10.5vw,190px)]"
        />

        <motion.div
          className="mt-8 max-w-[44ch]"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.sectional, ease: ease.entrance, delay: 0.8 }}
        >
          <p className="font-data text-[clamp(11px,1.1vw,13px)] uppercase tracking-[0.3em] text-ink">
            Frontend designer <span className="px-1 text-ink-dim">×</span> AI
          </p>
          <p className="mt-4 text-[clamp(15px,1.2vw,17px)] leading-[1.65] text-[#C8CFD8]">
            {site.tagline}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Magnetic>
              <a
                href="#work"
                className="group inline-flex items-center gap-3 bg-livery px-8 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-white"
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
      </motion.div>

      {/* Plane 5 — glass cards, in front of the name. */}
      <motion.div
        className="pointer-events-none absolute bottom-[14%] right-[7%] hidden w-[260px] flex-col gap-3 lg:flex"
        style={reduced ? undefined : front}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: duration.sectional, ease: ease.entrance, delay: 1 }}
      >
        {[
          ["Sector", <SessionTimer key="s" />],
          ["Based", site.based],
          ["Status", "Open to work"],
        ].map(([label, value], i) => (
          <div
            key={String(label)}
            className="font-data border border-[rgba(245,246,247,0.16)] bg-[rgba(8,9,11,0.6)] px-5 py-4 text-[10px] uppercase tracking-[0.2em] backdrop-blur-xl"
            style={{ marginLeft: i * 22 }}
          >
            <p className="mb-1.5 text-[9px] tracking-[0.26em] text-ink-dim opacity-70">
              {label}
            </p>
            <p className={i === 2 ? "text-signal" : "text-ink"}>{value}</p>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
