import { useRef } from "react";
import { Footer } from "./components/layout/Footer";
import { Nav } from "./components/layout/Nav";
import { TimingTower, TowerBarMobile } from "./components/layout/TimingTower";
import { CursorReticle } from "./components/ui/CursorReticle";
import { Divider } from "./components/ui/Divider";
import { SmoothScroll } from "./motion/SmoothScroll";
import { ThemeDriver } from "./motion/ThemeDriver";
import { HeroA } from "./sections/heroes/HeroA";
import { HeroB } from "./sections/heroes/HeroB";
import { HeroC } from "./sections/heroes/HeroC";
import { HeroD } from "./sections/heroes/HeroD";
import { About } from "./sections/About";
import { Capabilities } from "./sections/Capabilities";
import { Contact } from "./sections/Contact";
import { Hero } from "./sections/Hero";
import { Ignition } from "./sections/Ignition";
import { Work } from "./sections/Work";

/**
 * SPLIT LIVERY — a race weekend in three acts.
 *
 *   Act I    night   Ignition · Grid
 *   ── divider (the world inverts behind it)
 *   Act II   day     Formation Lap · Setup Sheet · Race
 *   ── divider (and back)
 *   Act III  night   Podium · Footer
 *
 * `dayRef` spans Act II. ThemeDriver measures it and interpolates `--world`
 * across its boundaries, which cross-fades every semantic colour on the page at
 * once. Acts I and III pin themselves to the carbon palette explicitly, so they
 * stay night whatever the driver is doing.
 */
/**
 * TEMPORARY — hero lab.
 *
 * Four candidate heroes selectable with `?hero=a|b|c|d`. Three rounds of
 * agreeing on a design in prose failed, so the point of this is to put real
 * screenshots in front of a decision instead of adjectives.
 *
 * This switch and the losing variants get deleted once one is chosen.
 */
const HERO_VARIANTS: Record<string, () => React.JSX.Element> = {
  a: HeroA,
  b: HeroB,
  c: HeroC,
  d: HeroD,
};

function pickHero() {
  if (typeof window === "undefined") return Hero;
  const key = new URLSearchParams(window.location.search).get("hero");
  return (key && HERO_VARIANTS[key]) || Hero;
}

export default function App() {
  const dayRef = useRef<HTMLDivElement>(null);
  const HeroVariant = pickHero();

  return (
    // `overflow-x-clip`, never `overflow-x-hidden`. `hidden` computes the other
    // axis to `auto`, which makes this element a scroll container — and a
    // scroll container silently demotes every `position: sticky` descendant to
    // static. That single class was disabling the sticky nav *and* the entire
    // pinned Work rail. `clip` bounds the overflow without creating one.
    <div id="top" className="relative w-full overflow-x-clip bg-bg text-fg">
      <Ignition />
      <SmoothScroll />
      <ThemeDriver targetRef={dayRef} />

      {/* Two chrome layers, not four. The right-edge speed trace and the hero's
          timing bar both went — four simultaneous instrument overlays read as
          clutter rather than as instrumentation. */}
      {/* The lab variants are full-bleed compositions; the tower's 210px gutter
          fights all of them. Hidden while a variant is being previewed. */}
      {HeroVariant === Hero && <TimingTower />}

      {/* Fixed, not sticky. A sticky header sits in normal flow, so it pushed
          the hero down by its own 61px — and a `min-h-[100svh]` hero starting
          at y=61 ends 61px below the fold, taking the timing bar with it.
          Fixed takes it out of flow; the hero's own top padding clears it. */}
      <header className="fixed inset-x-0 top-0 z-50">
        <TowerBarMobile />
        <Nav />
      </header>

      <main>
        <HeroVariant />

        <Divider
          src="/uploads/car-white-h.jpg"
          alt=""
          caption="Reference imagery · not portfolio work"
        />

        <div ref={dayRef}>
          <About />
          <Capabilities />
          <Work />
        </div>

        <Divider
          src="/uploads/car-mustang-h.jpg"
          alt=""
          caption="Reference imagery · not portfolio work"
        />

        <Contact />
      </main>

      <Footer />
      <CursorReticle />
    </div>
  );
}
