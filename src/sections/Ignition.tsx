import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { SectorBar } from "../components/telemetry/SectorBar";
import { duration, ease } from "../motion/tokens";
import { useReducedMotion } from "../motion/useReducedMotion";

export const IGNITION_KEY = "jk.ignition.seen";

const SECTORS = [0, 1, 2, 3, 4];
const FIRST_LAMP_MS = 300;
const LAMP_INTERVAL_MS = 380;
const HOLD_AFTER_LAST_MS = 700;

/**
 * Systems-boot set-piece. Spec D8: once per session, so a reload or a return
 * visit within the session goes straight to the site — the incumbent replayed
 * on every load, which punished exactly the people who came back.
 * Skipped entirely under reduced motion — not shortened, skipped.
 */
export function Ignition() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem(IGNITION_KEY) !== "1";
  });
  const [lit, setLit] = useState(0);

  const dismiss = useCallback(() => {
    sessionStorage.setItem(IGNITION_KEY, "1");
    setOpen(false);
    document.body.style.overflow = "";
  }, []);

  useEffect(() => {
    if (reduced) {
      // Never show, and never leave the body scroll-locked.
      sessionStorage.setItem(IGNITION_KEY, "1");
      setOpen(false);
      document.body.style.overflow = "";
      return;
    }
    if (!open) return;

    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        dismiss();
      }
    };
    window.addEventListener("keydown", onKey);

    const timers = SECTORS.map((_, i) =>
      setTimeout(() => setLit(i + 1), FIRST_LAMP_MS + i * LAMP_INTERVAL_MS)
    );
    timers.push(
      setTimeout(
        dismiss,
        FIRST_LAMP_MS + SECTORS.length * LAMP_INTERVAL_MS + HOLD_AFTER_LAST_MS
      )
    );

    return () => {
      window.removeEventListener("keydown", onKey);
      timers.forEach(clearTimeout);
      document.body.style.overflow = "";
    };
  }, [open, reduced, dismiss]);

  if (reduced) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="button"
          tabIndex={0}
          aria-label="Skip intro animation"
          onClick={dismiss}
          className="fixed inset-0 z-[300] flex cursor-pointer flex-col items-center justify-center gap-11 bg-carbon text-ink"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: "-102%" }}
          transition={{ duration: duration.setPiece, ease: ease.exit }}
        >
          <div aria-hidden="true" className="grid-rule pointer-events-none absolute inset-0" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_42%,rgba(225,6,0,0.14)_0%,transparent_62%)]"
          />

          <p className="font-data relative text-[11px] uppercase tracking-[0.5em] text-ink-dim">
            Start Procedure
          </p>

          {/* Five lights on the gantry, lit left to right. */}
          <div
            aria-hidden="true"
            className="relative flex items-center gap-3 border border-[rgba(245,246,247,0.14)] bg-[rgba(8,9,11,0.6)] px-5 py-4 sm:gap-5 sm:px-7"
          >
            {SECTORS.map((i) => {
              const on = i < lit;
              return (
                <span key={i} className="flex flex-col gap-2.5">
                  {[0, 1].map((row) => (
                    <span
                      key={row}
                      className="block h-[clamp(22px,6vw,42px)] w-[clamp(22px,6vw,42px)] rounded-full transition-all duration-200"
                      style={{
                        background: on ? "#E10600" : "rgba(245,246,247,0.06)",
                        boxShadow: on
                          ? "0 0 28px 6px rgba(225,6,0,0.55), inset 0 0 12px rgba(255,120,110,0.55)"
                          : "inset 0 0 10px rgba(0,0,0,0.7)",
                      }}
                    />
                  ))}
                </span>
              );
            })}
          </div>

          {/* The sector bars stay as the boot readout under the gantry. */}
          <div aria-hidden="true" className="relative flex w-[min(78vw,520px)] flex-col gap-2">
            {SECTORS.map((i) => (
              <SectorBar
                key={i}
                progress={i < lit ? 1 : 0}
                state={i < lit ? "clear" : "idle"}
              />
            ))}
          </div>

          <p
            className="font-display relative text-[clamp(30px,5.5vw,68px)] uppercase tracking-[-0.03em]"
            style={{ color: lit >= SECTORS.length ? "#00E0A4" : "#F5F6F7" }}
          >
            {lit >= SECTORS.length ? "Lights Out" : "Stand By"}
          </p>
          <p className="font-data relative text-[10px] uppercase tracking-[0.28em] text-ink-dim opacity-70">
            Click to skip →
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
