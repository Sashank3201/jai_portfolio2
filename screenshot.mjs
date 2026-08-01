// Screenshot tool per CLAUDE.md workflow.
// Usage: node screenshot.mjs <url> [label] [width] [height]
//   node screenshot.mjs http://localhost:3000
//   node screenshot.mjs http://localhost:3000 hero 1440 900
//   node screenshot.mjs http://localhost:3000 mobile 390 844
// Saves to "./temporary screenshots/screenshot-N[-label].png" (auto-incremented).
import puppeteer from "puppeteer";
import fs from "node:fs";
import path from "node:path";

const url = process.argv[2] ?? "http://localhost:3000";
const label = process.argv[3] ?? "";
const width = Number(process.argv[4] ?? 1440);
const height = Number(process.argv[5] ?? 900);

const outDir = path.join(process.cwd(), "temporary screenshots");
fs.mkdirSync(outDir, { recursive: true });

const next =
  fs
    .readdirSync(outDir)
    .map((f) => f.match(/^screenshot-(\d+)/))
    .filter(Boolean)
    .reduce((m, x) => Math.max(m, Number(x[1])), 0) + 1;

const outFile = path.join(
  outDir,
  `screenshot-${next}${label ? `-${label}` : ""}.png`
);

const browser = await puppeteer.launch({
  timeout: 120000,
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
await page.setViewport({ width, height, deviceScaleFactor: 1 });

const consoleErrors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(msg.text());
});
page.on("pageerror", (err) => consoleErrors.push(String(err)));

await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
// Let load animations / fonts / preloader settle before capturing.
await new Promise((r) => setTimeout(r, 3500));

// Scroll through the whole page so IntersectionObserver/whileInView reveals
// (which are once:true) have all fired before capture.
await page.evaluate(async () => {
  await new Promise((resolve) => {
    let steps = 0;
    const step = () => {
      window.scrollBy(0, window.innerHeight * 0.7);
      steps += 1;
      const bottom =
        window.scrollY + window.innerHeight >= document.body.scrollHeight - 2;
      if (bottom || steps > 60) resolve();
      else setTimeout(step, 350);
    };
    step();
  });
});
await new Promise((r) => setTimeout(r, 1500));

const selector = process.argv[6];
if (selector) {
  // Viewport-only capture of a specific section.
  await page.evaluate((sel) => {
    document.querySelector(sel)?.scrollIntoView({ block: "start" });
  }, selector);
  await new Promise((r) => setTimeout(r, 1800));
  await page.screenshot({ path: outFile, fullPage: false });
} else {
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: outFile, fullPage: true });
}
await browser.close();

console.log(`saved: ${outFile}`);
if (consoleErrors.length) {
  console.log("CONSOLE ERRORS:");
  for (const e of consoleErrors) console.log("  " + e);
} else {
  console.log("no console errors");
}
