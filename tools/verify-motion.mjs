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
      // Scoped to the Race section: the Garage act also uses <article>.
      articles: document.querySelectorAll("#work article").length,
      reticle: !!document.querySelector(".z-\\[400\\]"),
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    };
  });

  check("Lenis is destroyed (no lenis classes on <html>)", !/lenis/.test(r.lenisClasses), r.lenisClasses || "(no classes)");
  check("Ignition is skipped entirely", r.ignition === false);
  check("Work pin falls back to a static grid", r.workInlineHeight === "(none)" && !r.stickyChild, `inline height ${r.workInlineHeight}`);
  check("All work cards still render", r.articles === 4, `${r.articles} articles`);
  // The speed-trace assertion was dropped with the component. Keeping it would
  // have passed forever without testing anything.
  check("Cursor reticle is absent", r.reticle === false);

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

  // --- Hero copy over the photographic plate ------------------------------
  // Nominal background colours are meaningless here: the hero stacks a
  // photograph, a red rim gradient, a base gradient, a grid and grain, and the
  // copy sits on top of all of it. So this screenshots the exact rectangle
  // behind each text block and measures the pixels that actually composited —
  // which also survives any future change to how that background is built.
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 900));

  const targets = await page.evaluate(() =>
    [["tagline", document.querySelector('[data-hero="tagline"]')]]
      .filter(([, el]) => el)
      .map(([label, el]) => {
        const r = el.getBoundingClientRect();
        return {
          label,
          colour: getComputedStyle(el).color.match(/[\d.]+/g).slice(0, 3).map(Number),
          clip: {
            x: Math.max(0, Math.round(r.left)),
            y: Math.max(0, Math.round(r.top)),
            width: Math.max(1, Math.round(r.width)),
            height: Math.max(1, Math.round(r.height)),
          },
        };
      })
  );

  check("hero contrast targets all resolve", targets.length === 1, `${targets.length} found`);

  // Scratch page used only to decode the screenshots back into pixels.
  const scratch = await browser.newPage();
  await scratch.goto("data:text/html,<canvas id=c></canvas>");

  for (const target of targets) {
    // Hide the text before capturing. Screenshotting the region with the glyphs
    // still in it makes the brightest pixel the text itself, and the check
    // reports a meaningless 1.00 — which is exactly what it did first time.
    // `visibility` rather than `display` so the box keeps its geometry.
    await page.evaluate((label) => {
      document.querySelector(`[data-hero="${label}"]`).style.visibility = "hidden";
    }, target.label);
    const shot = await page.screenshot({ clip: target.clip, encoding: "base64" });
    await page.evaluate((label) => {
      document.querySelector(`[data-hero="${label}"]`).style.visibility = "";
    }, target.label);
    const maxLum = await scratch.evaluate(async (b64) => {
      const img = new Image();
      img.src = "data:image/png;base64," + b64;
      await img.decode();
      const c = document.getElementById("c");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const { data } = ctx.getImageData(0, 0, img.width, img.height);
      let max = 0;
      // Brightest pixel behind the text is the worst case for light copy.
      for (let i = 0; i < data.length; i += 4) {
        const l = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
        if (l > max) max = l;
      }
      return max;
    }, shot);

    const lum = (c) => {
      const f = (v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const bg = lum([maxLum, maxLum, maxLum]);
    const fg = lum(target.colour);
    const [hi, lo] = [fg, bg].sort((a, b) => b - a);
    const ratio = (hi + 0.05) / (lo + 0.05);

    // Worst case, not average: the brightest pixel anywhere behind the block.
    check(
      `hero: "${target.label}" clears 4.5:1 over its brightest pixel`,
      ratio >= 4.5,
      ratio.toFixed(2)
    );
  }

  await scratch.close();

  await page.close();
}

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILING` : "\nall checks passed");
process.exit(failures.length ? 1 : 0);
