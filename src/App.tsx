import { useRef } from "react";
import { Footer } from "./components/layout/Footer";
import { Nav } from "./components/layout/Nav";
import { TimingTower, TowerBarMobile } from "./components/layout/TimingTower";
import { CursorReticle } from "./components/ui/CursorReticle";
import { Divider } from "./components/ui/Divider";
import { SmoothScroll } from "./motion/SmoothScroll";
import { ThemeDriver } from "./motion/ThemeDriver";
import { About } from "./sections/About";
import { Capabilities } from "./sections/Capabilities";
import { Contact } from "./sections/Contact";
import { Garage } from "./sections/Garage";
import { Hero } from "./sections/Hero";
import { Ignition } from "./sections/Ignition";
import { PitWall } from "./sections/PitWall";
import { TeamRadio } from "./sections/TeamRadio";
import { Work } from "./sections/Work";

/**
 * SPLIT LIVERY — a race weekend in three acts, eight sessions.
 *
 *   Act I   night   Ignition · 00 Grid
 *   ── divider (the world inverts behind it)
 *   Act II  day     01 Formation Lap · 02 Setup Sheet · 03 Pit Wall ·
 *                   04 Race · 05 Team Radio · 06 Garage
 *   ── divider (and back)
 *   Act III night   07 Podium · Footer
 *
 * `dayRef` spans Act II. ThemeDriver measures it and interpolates `--world`
 * across its boundaries, which cross-fades every semantic colour at once. The
 * dividers are taller than the viewport so the mid-transition — where surfaces
 * pass through a grey neither light nor dark text can sit on — is never
 * actually on screen. tools/verify-motion.mjs asserts exactly that.
 *
 * Acts I and III pin themselves to carbon explicitly, so they stay night
 * whatever the driver is doing.
 */
export default function App() {
  const dayRef = useRef<HTMLDivElement>(null);

  return (
    // `overflow-x-clip`, never `overflow-x-hidden`: `hidden` computes the other
    // axis to `auto`, making this a scroll container, which silently demotes
    // every `position: sticky` descendant to static — including the pinned Race
    // rail and the nav.
    <div id="top" className="relative w-full overflow-x-clip bg-bg text-fg">
      <Ignition />
      <SmoothScroll />
      <ThemeDriver targetRef={dayRef} />

      <TimingTower />

      {/* Fixed, not sticky. In flow the header pushed a `min-h-[100svh]` hero
          down by its own height, putting the hero's foot below the fold. */}
      <header className="fixed inset-x-0 top-0 z-50">
        <TowerBarMobile />
        <Nav />
      </header>

      <main>
        <Hero />

        <Divider
          src="/uploads/car-white-h.jpg"
          alt=""
          caption="Reference imagery · not portfolio work"
        />

        <div ref={dayRef}>
          <About />
          <Capabilities />
          <PitWall />
          <Work />
          <TeamRadio />
          <Garage />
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
