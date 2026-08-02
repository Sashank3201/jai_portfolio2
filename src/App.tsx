import { Footer } from "./components/layout/Footer";
import { Nav } from "./components/layout/Nav";
import { SmoothScroll } from "./motion/SmoothScroll";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { Craft } from "./sections/Craft";
import { Hero } from "./sections/Hero";

/**
 * Four sections and a footer.
 *
 * Everything the six previous versions carried — the pinned work rail, the
 * timing tower, the day/night theme inversion, the wind-tunnel canvas, the
 * start-lights curtain, full-bleed dividers — is gone. Two reasons, and both
 * came from the user rather than from taste:
 *
 *  - the brief is "clean and minimal", and all of that was the opposite;
 *  - there is no shipped work yet, so a project grid would have had to be
 *    invented, which is what made the earlier versions feel hollow.
 *
 * F1 survives as the accent colour and the mono micro-labels. Everything else
 * about it was costume.
 */
export default function App() {
  return (
    <div id="top" className="relative min-h-screen overflow-x-clip bg-bg text-fg">
      <SmoothScroll />
      <Nav />

      <main>
        <Hero />
        <Craft />
        <About />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}
