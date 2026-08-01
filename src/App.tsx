import { Footer } from "./components/layout/Footer";
import { Nav } from "./components/layout/Nav";
import { ProgressRail } from "./components/layout/ProgressRail";
import { CursorReticle } from "./components/ui/CursorReticle";
import { About } from "./sections/About";
import { Capabilities } from "./sections/Capabilities";
import { Contact } from "./sections/Contact";
import { Hero } from "./sections/Hero";
import { Ignition } from "./sections/Ignition";
import { Work } from "./sections/Work";

export default function App() {
  return (
    <div id="top" className="relative w-full overflow-x-hidden bg-carbon text-ink">
      <Ignition />

      <div className="sticky top-0 z-50">
        <ProgressRail />
        <Nav />
      </div>

      <main>
        <Hero />
        <About />
        <Capabilities />
        <Work />
        <Contact />
      </main>

      <Footer />
      <CursorReticle />
    </div>
  );
}
