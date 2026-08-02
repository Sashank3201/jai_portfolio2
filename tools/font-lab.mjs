// Renders a typeface specimen at true hero size and screenshots it.
//
// This exists because the last swap — Archivo to Anybody — was real in the code
// and invisible on screen: both are wide grotesques, so in all-caps at monument
// scale they read identically. Choosing a display face from a written
// description is how that happened. Choose it by looking at it instead.
//
// The candidate list deliberately spans categories (condensed, geometric,
// quirky, serif) so no two options can be confused for each other.
//
//   node tools/font-lab.mjs
import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer";

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

const CANDIDATES = [
  { name: "Anybody", css: "Anybody:wdth,wght@150,800", note: "current — wide grotesque", varset: '"wdth" 150, "wght" 800' },
  { name: "Archivo", css: "Archivo:wdth,wght@125,800", note: "previous — wide grotesque", varset: '"wdth" 125, "wght" 800' },
  { name: "Anton", css: "Anton", note: "heavy condensed, poster" },
  { name: "Bebas Neue", css: "Bebas+Neue", note: "tall condensed caps" },
  { name: "Unbounded", css: "Unbounded:wght@800", note: "geometric, luxury-brand" },
  { name: "Syne", css: "Syne:wght@800", note: "quirky, art-directed" },
  { name: "Instrument Serif", css: "Instrument+Serif", note: "high-contrast serif" },
  { name: "Bricolage Grotesque", css: "Bricolage+Grotesque:opsz,wght@96,800", note: "expressive editorial" },
];

const BODY = [
  { name: "Space Grotesk", css: "Space+Grotesk:wght@400", note: "current body" },
  { name: "Instrument Sans", css: "Instrument+Sans:wght@400", note: "neutral body" },
];

const outDir = path.join(process.cwd(), "temporary screenshots");
await fs.mkdirSync?.(outDir, { recursive: true });
await fs.mkdir(outDir, { recursive: true });

// Build one stylesheet of real @font-face rules with the woff2 inlined as data
// URIs, so the specimen page needs no server and no network.
let faceCss = "";
for (const f of [...CANDIDATES, ...BODY]) {
  const url = `https://fonts.googleapis.com/css2?family=${f.css}&display=swap`;
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) {
    console.warn(`skip ${f.name}: ${res.status}`);
    f.missing = true;
    continue;
  }
  const css = await res.text();
  const block = css.split("/* ").find((b) => b.startsWith("latin */")) ?? css;
  const src = block.match(/src:\s*url\((https:[^)]+\.woff2)\)/);
  if (!src) {
    console.warn(`skip ${f.name}: no woff2`);
    f.missing = true;
    continue;
  }
  const bin = await fetch(src[1], { headers: { "User-Agent": UA } });
  const b64 = Buffer.from(await bin.arrayBuffer()).toString("base64");
  const weights = block.match(/font-weight:\s*([^;]+);/)?.[1] ?? "400";
  const stretch = block.match(/font-stretch:\s*([^;]+);/)?.[1];
  faceCss += `@font-face{font-family:'${f.name}';font-weight:${weights};${
    stretch ? `font-stretch:${stretch};` : ""
  }src:url(data:font/woff2;base64,${b64}) format('woff2');}\n`;
  console.log("loaded", f.name);
}

const specimens = CANDIDATES.filter((f) => !f.missing)
  .map(
    (f, i) => `
  <section class="row">
    <div class="meta">
      <span class="idx">${String(i + 1).padStart(2, "0")}</span>
      <span class="name">${f.name}</span>
      <span class="note">${f.note}</span>
    </div>
    <div class="specimen" style="font-family:'${f.name}';${
      f.varset ? `font-variation-settings:${f.varset};` : "font-weight:800;"
    }">JAI KARTHIK</div>
  </section>`
  )
  .join("");

const bodySamples = BODY.filter((f) => !f.missing)
  .map(
    (f) => `
  <section class="row">
    <div class="meta"><span class="name">${f.name}</span><span class="note">${f.note}</span></div>
    <p class="body" style="font-family:'${f.name}'">Crafting high-performance interfaces where design precision meets applied intelligence — engineered like a race car, detailed like a blueprint.</p>
  </section>`
  )
  .join("");

const html = `<!doctype html><meta charset="utf-8"><style>
${faceCss}
*{margin:0;padding:0;box-sizing:border-box}
body{background:#08090b;color:#f5f6f7;padding:56px 64px;font-family:ui-monospace,monospace}
h1{font-size:12px;letter-spacing:.34em;text-transform:uppercase;color:#8b94a3;margin-bottom:40px}
h2{font-size:12px;letter-spacing:.34em;text-transform:uppercase;color:#8b94a3;margin:56px 0 28px}
.row{border-top:1px solid rgba(245,246,247,.12);padding:26px 0}
.meta{display:flex;align-items:baseline;gap:16px;margin-bottom:14px;
  font-size:11px;letter-spacing:.22em;text-transform:uppercase}
.idx{color:#e10600}
.name{color:#f5f6f7}
.note{color:#8b94a3}
.specimen{font-size:118px;line-height:.92;text-transform:uppercase;letter-spacing:-.03em;white-space:nowrap}
.body{font-size:19px;line-height:1.65;color:#c3cad4;max-width:62ch}
</style>
<h1>Display candidates · "JAI KARTHIK" at hero scale</h1>
${specimens}
<h2>Body candidates</h2>
${bodySamples}`;

const htmlPath = path.join(outDir, "font-lab.html");
await fs.writeFile(htmlPath, html);

const browser = await puppeteer.launch({ args: ["--no-sandbox", "--disable-setuid-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 1500, height: 1200 });
await page.goto(`file://${htmlPath}`, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 600));
const out = path.join(outDir, "font-lab.png");
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log("\nsaved", out);
