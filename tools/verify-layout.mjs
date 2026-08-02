// Asserts the single content column lines up at every width, and that nothing
// overflows horizontally.
//
// Successor to verify-align.mjs, which measured the old `.rail` — a 210px
// left gutter that existed to clear a timing tower the site no longer has.
// The invariant is the same and it earned its keep once already: an earlier
// build had three different left edges above 1560px, invisible at 1440.
//
//   node tools/verify-layout.mjs [url]
import puppeteer from "puppeteer";

const URL = process.argv[2] ?? "http://localhost:3000";
const WIDTHS = [390, 768, 1280, 1440, 1920, 2560];

const failures = [];
const check = (name, pass, detail = "") => {
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!pass) failures.push(name);
};

const browser = await puppeteer.launch({ args: ["--no-sandbox", "--disable-setuid-sandbox"] });

for (const width of WIDTHS) {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 900 });
  await page.goto(URL, { waitUntil: "load", timeout: 90000 });
  await new Promise((r) => setTimeout(r, 700));

  const report = await page.evaluate(() => {
    const edges = [...document.querySelectorAll(".page")].map((el) => {
      const rect = el.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(el).paddingLeft);
      return Math.round((rect.left + pad) * 100) / 100;
    });
    return {
      edges,
      scrollW: document.documentElement.scrollWidth,
      count: edges.length,
    };
  });

  const spread = Math.max(...report.edges) - Math.min(...report.edges);
  check(
    `${width}px: every .page shares one left edge`,
    spread <= 1,
    spread <= 1 ? `left ${report.edges[0]}px across ${report.count}` : `spread ${spread}`
  );
  check(`${width}px: no horizontal overflow`, report.scrollW <= width, `scrollWidth ${report.scrollW}`);

  await page.close();
}

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILING` : "\nall layout checks passed");
process.exit(failures.length ? 1 : 0);
