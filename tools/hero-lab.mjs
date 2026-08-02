// Captures every hero variant so the choice can be made from images.
//
//   node tools/hero-lab.mjs
//
// Temporary, like the variants themselves. Delete both once a direction is
// chosen.
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer";

const VARIANTS = [
  ["current", "wind tunnel"],
  ["a", "cinematic"],
  ["b", "depth collage"],
  ["c", "liquid gradient"],
  ["d", "split editorial"],
];

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

const outDir = path.join(process.cwd(), "temporary screenshots");
fs.mkdirSync(outDir, { recursive: true });

const browser = await puppeteer.launch({ args: ["--no-sandbox", "--disable-setuid-sandbox"] });
const errors = [];

for (const [key, label] of VARIANTS) {
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height });
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(`[${key}/${vp.name}] ${m.text().slice(0, 130)}`);
    });

    const url =
      key === "current" ? "http://localhost:3000" : `http://localhost:3000/?hero=${key}`;
    await page.goto(url, { waitUntil: "load", timeout: 90000 });
    // Skip the intro curtain; it would mask every variant identically.
    await page.evaluate(() => sessionStorage.setItem("jk.ignition.seen", "1"));
    await page.reload({ waitUntil: "load", timeout: 90000 });
    // Let entrance choreography settle — these are judged at rest, not mid-reveal.
    await new Promise((r) => setTimeout(r, 2600));

    const file = path.join(outDir, `hero-${key}-${vp.name}.png`);
    await page.screenshot({ path: file });
    console.log(`saved ${path.basename(file)}  (${label})`);
    await page.close();
  }
}

await browser.close();
console.log("\n--- CONSOLE ERRORS ---");
console.log(errors.length ? [...new Set(errors)].join("\n") : "(none)");
