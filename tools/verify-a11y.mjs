// Drives the two accessibility checks the plan specifies as manual DevTools
// work, so they can be re-run instead of re-clicked.
// Usage: node tools/verify-a11y.mjs [url]
import puppeteer from "puppeteer";

const URL = process.argv[2] ?? "http://localhost:3000";
const browser = await puppeteer.launch({ args: ["--no-sandbox"] });

/* ---------- prefers-reduced-motion: reduce ---------- */
const rm = await browser.newPage();
await rm.setViewport({ width: 1440, height: 900 });
await rm.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
await rm.goto(URL, { waitUntil: "networkidle2" });
await new Promise((r) => setTimeout(r, 2500));

const reduced = await rm.evaluate(() => {
  const counters = [...document.querySelectorAll(".font-data")]
    .map((n) => n.textContent.trim())
    .filter((t) => /^\d+(\.\d+)?$/.test(t));
  // Anything still mid-translate would report a non-identity matrix.
  const stillTransformed = [...document.querySelectorAll("main div")]
    .slice(0, 40)
    .filter((n) => {
      const t = getComputedStyle(n).transform;
      return t !== "none" && t !== "matrix(1, 0, 0, 1, 0, 0)";
    }).length;
  return {
    mediaQueryActive: matchMedia("(prefers-reduced-motion: reduce)").matches,
    ignitionPresent: !!document.querySelector('[aria-label="Skip intro animation"]'),
    bodyOverflow: document.body.style.overflow || "(unset)",
    counters,
    elementsStillTransformed: stillTransformed,
  };
});
console.log("--- REDUCED MOTION ---");
console.log(JSON.stringify(reduced, null, 2));
await rm.close();

/* ---------- keyboard traversal ---------- */
const kb = await browser.newPage();
await kb.setViewport({ width: 1440, height: 900 });
await kb.goto(URL, { waitUntil: "networkidle2" });
await new Promise((r) => setTimeout(r, 5000)); // let Ignition auto-dismiss

const stops = [];
for (let i = 0; i < 14; i++) {
  await kb.keyboard.press("Tab");
  // Elements with `transition-colors` also transition outline-color, so
  // sampling immediately reports the pre-transition value. Wait it out.
  await new Promise((r) => setTimeout(r, 400));
  const stop = await kb.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const s = getComputedStyle(el);
    return {
      tag: el.tagName.toLowerCase(),
      label: (el.textContent || "").trim().slice(0, 30).replace(/\s+/g, " "),
      outline: `${s.outlineWidth} ${s.outlineColor}`,
      offset: s.outlineOffset,
    };
  });
  if (stop) stops.push(stop);
}
console.log("--- KEYBOARD TRAVERSAL ---");
console.log(JSON.stringify(stops, null, 2));

await browser.close();
