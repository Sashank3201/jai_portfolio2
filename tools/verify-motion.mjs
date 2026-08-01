// Asserts the reduced-motion contract and the world-inversion contrast pairs.
// These are correctness checks, not visual ones — they must be run, not eyeballed.
//
//   node tools/verify-motion.mjs
import puppeteer from "puppeteer";

const URL = process.argv[2] ?? "http://localhost:3000";
const failures = [];
const check = (name, pass, detail = "") => {
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!pass) failures.push(name);
};

/** WCAG relative luminance from an rgb()/oklab() computed colour. */
function contrast(rgbA, rgbB) {
  const lum = ([r, g, b]) => {
    const f = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const [l1, l2] = [lum(rgbA), lum(rgbB)].sort((a, b) => b - a);
  return (l1 + 0.05) / (l2 + 0.05);
}

const browser = await puppeteer.launch({ args: ["--no-sandbox", "--disable-setuid-sandbox"] });

// ---------------------------------------------------------------- reduced
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: "reduce" },
  ]);
  await page.goto(URL, { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 900));

  const r = await page.evaluate(() => {
    const work = document.getElementById("work");
    return {
      lenisClasses: document.documentElement.className,
      lenisGlobal: typeof window.lenis,
      ignition: !!document.querySelector('[aria-label="Skip intro animation"]'),
      // The pinned rail sets an inline height of 100vh + travel. The static
      // grid sets no inline height at all.
      workInlineHeight: work?.style.height || "(none)",
      stickyChild: !!work?.querySelector(".sticky"),
      articles: document.querySelectorAll("article").length,
      speedTrace: document.querySelectorAll("svg path[stroke-linecap='round']").length,
      reticle: !!document.querySelector(".z-\\[400\\]"),
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    };
  });

  check("Lenis is destroyed (no lenis classes on <html>)", !/lenis/.test(r.lenisClasses), r.lenisClasses || "(no classes)");
  check("Ignition is skipped entirely", r.ignition === false);
  check("Work pin falls back to a static grid", r.workInlineHeight === "(none)" && !r.stickyChild, `inline height ${r.workInlineHeight}`);
  check("All work cards still render", r.articles === 4, `${r.articles} articles`);
  check("Speed trace is absent", r.speedTrace === 0);
  check("Cursor reticle is absent", r.reticle === false);
  check("Smooth scrolling is off", r.scrollBehavior === "auto", r.scrollBehavior);

  // The world must snap, not ramp, so mid-boundary should never be a blend.
  const worlds = await page.evaluate(async () => {
    const about = document.getElementById("about");
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const out = [];
    for (const y of [0, about.offsetTop - innerHeight * 0.5, about.offsetTop + 200]) {
      window.scrollTo(0, y);
      // ThemeDriver writes --world from a motion-value subscription, so the
      // new value lands on a later frame, not synchronously with the scroll.
      await frame();
      out.push(
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--world"))
      );
    }
    return out;
  });
  check(
    "World snaps rather than interpolating under reduced motion",
    worlds.every((w) => w === 0 || w === 1),
    JSON.stringify(worlds)
  );
  await page.close();
}

// ------------------------------------------------------------- contrast
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(URL, { waitUntil: "networkidle2" });
  await page.evaluate(() => sessionStorage.setItem("jk.ignition.seen", "1"));
  await page.reload({ waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 700));

  const pairs = await page.evaluate(() => {
    const probe = document.createElement("div");
    document.body.appendChild(probe);
    // Resolve through a canvas rather than parsing the computed string: these
    // colours are `color-mix(in oklab, …)`, so getComputedStyle hands back an
    // `oklab()` triple whose channels are neither 0–255 nor sRGB. Painting one
    // pixel and reading the bytes converts any colour space correctly.
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const sample = (prop) => {
      probe.style.color = `var(${prop})`;
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = getComputedStyle(probe).color;
      ctx.fillRect(0, 0, 1, 1);
      return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
    };
    const at = (world) => {
      document.documentElement.style.setProperty("--world", String(world));
      // Mirrors ThemeDriver's step so the sample matches what actually ships.
      document.documentElement.style.setProperty("--world-text", world >= 0.5 ? "1" : "0");
      return {
        bg: sample("--color-bg"),
        fg: sample("--color-fg"),
        fgDim: sample("--color-fg-dim"),
      };
    };
    const out = { night: at(0), day: at(1) };
    probe.remove();
    document.documentElement.style.removeProperty("--world");
    document.documentElement.style.removeProperty("--world-text");
    return out;
  });

  for (const [world, v] of Object.entries(pairs)) {
    const primary = contrast(v.fg, v.bg);
    const secondary = contrast(v.fgDim, v.bg);
    check(`${world}: primary text >= 4.5:1`, primary >= 4.5, primary.toFixed(2));
    check(`${world}: secondary text >= 4.5:1`, secondary >= 4.5, secondary.toFixed(2));
  }

  // The two stable worlds pass comfortably, but between them the surface
  // colour necessarily passes through a mid-grey that neither light nor dark
  // text can sit on. That is unavoidable in any cross-fade between an almost
  // black and an almost white page — so the contract is not "contrast holds
  // mid-transition", it is "mid-transition is never on screen". This walks the
  // real scroll range and asserts a divider fully covers the viewport wherever
  // the world is in flight.
  const inFlight = await page.evaluate(async () => {
    const frame = () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const dividers = [...document.querySelectorAll("[data-divider]")];
    const bad = [];
    const height = document.body.scrollHeight;

    for (let y = 0; y < height; y += 40) {
      window.scrollTo(0, y);
      await frame();
      const w = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--world")
      );
      if (w <= 0.02 || w >= 0.98) continue;
      const covered = dividers.some((d) => {
        const r = d.getBoundingClientRect();
        return r.top <= 0 && r.bottom >= innerHeight;
      });
      if (!covered) bad.push({ y, world: Number(w.toFixed(3)) });
    }
    window.scrollTo(0, 0);
    return bad;
  });

  check(
    "world is only ever mid-transition behind a full-viewport divider",
    inFlight.length === 0,
    inFlight.length ? `uncovered at ${JSON.stringify(inFlight.slice(0, 4))}` : "fully covered"
  );

  await page.close();
}

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILING` : "\nall checks passed");
process.exit(failures.length ? 1 : 0);
