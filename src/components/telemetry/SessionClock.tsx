import { useEffect, useState } from "react";

/**
 * Honest telemetry.
 *
 * This replaces the previous hero's "38 shipped" and "7 years" readouts, which
 * were invented numbers presented as credentials. Everything here is derived
 * from the visitor's own session, so the instrument-cluster styling stays
 * without any of it making a claim.
 */

/** Elapsed time on this page, mm:ss.mmm — a lap timer that is actually true. */
export function SessionTimer() {
  const [ms, setMs] = useState(0);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    // 10Hz is enough for a readable thousandths column and costs almost
    // nothing; a full rAF loop here would burn frames the set-pieces need.
    const tick = () => {
      setMs(performance.now() - start);
      raf = window.setTimeout(tick, 100);
    };
    tick();
    return () => window.clearTimeout(raf);
  }, []);

  const total = ms / 1000;
  const minutes = Math.floor(total / 60);
  const seconds = Math.floor(total % 60);
  const thousandths = Math.floor((total % 1) * 1000);

  return (
    <span>
      {minutes}:{String(seconds).padStart(2, "0")}.
      {String(thousandths).padStart(3, "0")}
    </span>
  );
}

/** The visitor's local time. */
export function LocalClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span>
      {String(now.getHours()).padStart(2, "0")}:{String(now.getMinutes()).padStart(2, "0")}:
      {String(now.getSeconds()).padStart(2, "0")}
    </span>
  );
}
