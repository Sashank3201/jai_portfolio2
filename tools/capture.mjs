// Batched inspection capture. Takes viewport (not full-page) shots at real
// scroll positions, because the site's signature transition is scroll-driven
// and a full-page screenshot renders everything at scrollY 0 — where the world
// inversion, the pinned Work rail and every scroll-linked set-piece are all in
// their initial state and therefore invisible.
//
//   node tools/capture.mjs [label]
import puppeteer from "puppeteer";
import fs from "node:fs";
import path from "node:path";

const label = process.argv[2] ?? "round";
const outDir = path.join(process.cwd(), "temporary screenshots");
fs.mkdirSync(outDir, { recursive: true });

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
  // Ultrawide only needs the hero and one day-act stop: it exists to catch
  // layout that drifts above 1560px, which is where the rail bug lived and
  // where a single 1440 round sees nothing at all.
  { name: "ultrawide", width: 2560, height: 1440, only: ["01-hero", "05-pitwall"] },
];

/** Each stop is [name, resolver] where resolver returns a scrollY. */
const STOPS = [
  ["01-hero", () => 0],
  ["02-inversion", () => document.getElementById("about").offsetTop - window.innerHeight * 0.55],
  ["03-about", () => document.getElementById("about").offsetTop + 40],
  ["04-setup", () => document.getElementById("capabilities").offsetTop + 40],
  ["05-pitwall", () => document.getElementById("process").offsetTop + 40],
  ["06-work", () => document.getElementById("work").offsetTop + window.innerHeight * 1.1],
  ["07-radio", () => document.getElementById("radio").offsetTop + 40],
  ["08-garage", () => document.getElementById("garage").offsetTop + 40],
  ["09-contact", () => document.getElementById("contact").offsetTop - 60],
];

const browser = await puppeteer.launch({
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});
const errors = [];

for (const vp of VIEWPORTS) {
  const page = await browser.newPage();
  await page.setViewport({ width: vp.width, height: vp.height });
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`[${vp.name}] ${m.text().slice(0, 140)}`);
  });
  page.on("requestfailed", (r) =>
    errors.push(`[${vp.name}] ${r.failure()?.errorText} ${r.url().slice(0, 90)}`)
  );

  await page.goto("http://localhost:3000", { waitUntil: "load", timeout: 90000 });
  // Skip the intro; it is verified separately and would mask every stop.
  await page.evaluate(() => sessionStorage.setItem("jk.ignition.seen", "1"));
  await page.reload({ waitUntil: "load", timeout: 90000 });
  await new Promise((r) => setTimeout(r, 900));

  for (const [name, resolver] of STOPS) {
    if (vp.only && !vp.only.includes(name)) continue;
    await page.evaluate((fn) => {
      window.scrollTo({ top: eval(`(${fn})`)(), behavior: "instant" });
    }, resolver.toString());
    // Lenis eases toward the target and the scroll-linked springs settle after
    // it; a short wait is the difference between capturing the transition and
    // capturing the result.
    await new Promise((r) => setTimeout(r, 1400));
    const file = path.join(outDir, `${label}-${vp.name}-${name}.png`);
    await page.screenshot({ path: file });
    console.log("saved", path.basename(file));
  }

  await page.close();
}

await browser.close();

console.log("\n--- CONSOLE / NETWORK ERRORS ---");
console.log(errors.length ? [...new Set(errors)].join("\n") : "(none)");
