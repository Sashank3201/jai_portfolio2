import { Counter } from "../components/telemetry/Counter";
import { Readout } from "../components/telemetry/Readout";
import { Parallax } from "../motion/Parallax";
import { Reveal } from "../motion/Reveal";

const tags = [
  { n: "01", label: "Interface Design" },
  { n: "02", label: "Frontend Engineering" },
  { n: "03", label: "Applied AI" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Three depth planes travelling at different rates. */}
      <Parallax rate={0.12} className="pointer-events-none absolute inset-0 z-0">
        <div aria-hidden="true" className="grid-rule h-full w-full" />
      </Parallax>
      <Parallax rate={0.28} className="pointer-events-none absolute inset-0 z-0">
        <div
          aria-hidden="true"
          className="h-full w-full"
          style={{
            background:
              "radial-gradient(120% 90% at 70% 20%, rgba(255,59,48,0.10) 0%, transparent 55%), radial-gradient(90% 70% at 20% 80%, rgba(0,224,164,0.06) 0%, transparent 60%)",
          }}
        />
      </Parallax>
      <div
        aria-hidden="true"
        className="grain pointer-events-none absolute inset-0 z-[1] opacity-60"
      />

      <div className="relative z-[2] mx-auto flex min-h-[calc(100vh-66px)] max-w-[1280px] flex-col justify-center px-5 py-24 sm:px-8 lg:px-16">
        <div className="max-w-[840px]">
          <Reveal className="mb-8 flex items-center gap-4">
            <span aria-hidden="true" className="h-[9px] w-[9px] rounded-full bg-hot" />
            <span className="font-data text-xs uppercase tracking-[0.34em] text-hot">
              Fig.01 — Portfolio / 2026
            </span>
          </Reveal>

          <Reveal delay={0.09}>
            <h1 className="font-display uppercase leading-[1.02] tracking-[-0.03em]">
              <span className="block text-[clamp(44px,9.4vw,148px)]">Jai</span>
              <span className="block text-[clamp(44px,9.4vw,148px)] text-hot">Karthik</span>
            </h1>
          </Reveal>

          <Reveal delay={0.18} className="mt-8">
            <p className="text-[clamp(15px,1.6vw,20px)] font-semibold uppercase tracking-[0.26em] text-ink-dim">
              Frontend Designer <span className="px-1 text-hot">×</span> AI
            </p>
          </Reveal>

          <Reveal delay={0.26} className="mt-6">
            <p className="max-w-[46ch] text-[clamp(15px,1.2vw,18px)] leading-[1.7] text-ink-dim">
              Crafting high‑performance interfaces where design precision meets applied
              intelligence — engineered like a race car, detailed like a blueprint.
            </p>
          </Reveal>

          <Reveal delay={0.34} className="mt-10 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span
                key={t.n}
                className="font-data hairline bg-raised px-4 py-2 text-xs uppercase tracking-[0.14em] text-ink-dim"
              >
                <span className="text-hot">{t.n}</span>&nbsp;&nbsp;{t.label}
              </span>
            ))}
          </Reveal>

          <Reveal delay={0.42} className="mt-12 flex flex-wrap items-center gap-6">
            <a
              href="#work"
              className="shadow-panel inline-flex items-center gap-3 bg-ink px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-carbon transition-transform duration-150 hover:-translate-y-px active:translate-y-px"
            >
              View Work{" "}
              <span aria-hidden="true" className="font-data">
                ▸
              </span>
            </a>
            <a
              href="#contact"
              className="font-data border-b border-ink-faint pb-1 text-xs uppercase tracking-[0.2em] text-ink-dim transition-colors duration-200 hover:border-ink hover:text-ink focus-visible:text-ink"
            >
              Get in touch
            </a>
          </Reveal>

          <Reveal delay={0.5} className="mt-16 flex flex-wrap gap-10">
            <Readout label="Sector 1">
              <Counter to={24.118} decimals={3} />
            </Readout>
            <Readout label="Shipped">
              <Counter to={38} />
            </Readout>
            <Readout label="Years">
              <Counter to={7} />
            </Readout>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
