// Asserts that every rail-aligned element shares one left edge, at four widths.
//
// This exists because the previous build had three different left edges above
// 1560px — `max-w-[1560px]` and `pl-[210px]` were hand-copied into 15 places
// and combined three different ways (both on one element, split across a
// section/inner pair, or padding with no max-width at all). At 1440 the three
// coincide exactly, so a single-width screenshot round showed nothing wrong
// while 1920 and 2560 were visibly broken.
//
// Eyeballing one viewport is how that shipped. This is the gate.
//
//   node tools/verify-align.mjs [url]
import puppeteer from "puppeteer";

const URL = process.argv[2] ?? "http://localhost:3000";
const WIDTHS = [1280, 1440, 1920, 2560];
const TOLERANCE = 1; // px

const failures = [];
const check = (name, pass, detail = "") => {
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!pass) failures.push(name);
};

const browser = await puppeteer.launch({ args: ["--no-sandbox", "--disable-setuid-sandbox"] });

for (const width of WIDTHS) {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 900 });
  await page.goto(URL, { waitUntil: "networkidle2" });
  await page.evaluate(() => sessionStorage.setItem("jk.ignition.seen", "1"));
  await page.reload({ waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 800));

  const report = await page.evaluate(async () => {
    const frame = () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const edges = [];
    const push = (label, el) => {
      if (!el) return;
      edges.push({ label, left: Math.round(el.getBoundingClientRect().left * 100) / 100 });
    };

    // Every `.rail` element's *content-box* left edge. This is the invariant
    // itself: padding-inline from the viewport edge, no max-width, no auto
    // margins. Reintroducing a centred box anywhere shows up here immediately.
    for (const el of document.querySelectorAll(".rail")) {
      const rect = el.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(el).paddingLeft);
      edges.push({
        label: `rail:${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}`,
        left: Math.round((rect.left + pad) * 100) / 100,
      });
    }

    push("nav badge", document.querySelector("header a[href='#top'] span"));
    push("hero h1", document.querySelector("h1"));

    // Scroll each section into view first: headings sit behind a clip mask
    // until revealed, and an unrevealed line reports a transformed box.
    //
    // About is deliberately excluded from the heading sweep — it is the
    // asymmetric editorial split, so its h2 sits in grid column 7 by design.
    // Its *figure* is the element that must meet the rail, so that is measured
    // instead.
    for (const id of ["about", "capabilities", "work", "contact"]) {
      const section = document.getElementById(id);
      if (!section) continue;
      window.scrollTo(0, section.offsetTop + 40);
      await frame();
      await new Promise((r) => setTimeout(r, 450));
      push(
        `${id} ${id === "about" ? "figure" : "h2"}`,
        section.querySelector(id === "about" ? "figure" : "h2")
      );
    }

    window.scrollTo(0, document.body.scrollHeight);
    await frame();
    await new Promise((r) => setTimeout(r, 400));
    push("footer mark", document.querySelector("footer span:not([aria-hidden]) span, footer .font-display"));

    // The hero heading must never exceed its own rail.
    window.scrollTo(0, 0);
    await frame();
    const h1 = document.querySelector("h1");
    const line = h1?.querySelector("span > span") ?? h1;
    const railRight =
      innerWidth -
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rail-r"));
    const overflow = line ? Math.round(line.getBoundingClientRect().right - railRight) : 0;

    return { edges, overflow, scrollW: document.documentElement.scrollWidth };
  });

  const lefts = report.edges.map((e) => e.left);
  const spread = Math.max(...lefts) - Math.min(...lefts);

  check(
    `${width}px: all rail elements share one left edge`,
    spread <= TOLERANCE,
    spread <= TOLERANCE
      ? `left ${lefts[0]}px`
      : `spread ${spread.toFixed(1)}px — ${report.edges
          .map((e) => `${e.label}:${e.left}`)
          .join("  ")}`
  );

  check(
    `${width}px: hero heading stays inside the rail`,
    report.overflow <= 0,
    report.overflow > 0 ? `overflows by ${report.overflow}px` : "fits"
  );

  check(
    `${width}px: no horizontal page overflow`,
    report.scrollW <= width,
    `scrollWidth ${report.scrollW}`
  );

  await page.close();
}

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILING` : "\nall alignment checks passed");
process.exit(failures.length ? 1 : 0);
