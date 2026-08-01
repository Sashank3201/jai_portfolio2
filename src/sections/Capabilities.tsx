import { SectorBar } from "../components/telemetry/SectorBar";
import { Reveal } from "../motion/Reveal";

const items = [
  {
    n: "01",
    title: "Interface Design",
    body: "Systems, interaction, and motion designed with engineering precision. Every state, every transition, drawn to spec.",
    progress: 0.92,
    state: "clear" as const,
  },
  {
    n: "02",
    title: "Frontend Engineering",
    body: "Production‑grade React and TypeScript. Fast, accessible, and pixel‑true — shipped, not just designed.",
    progress: 0.86,
    state: "clear" as const,
  },
  {
    n: "03",
    title: "Applied AI",
    body: "LLM‑powered features and agentic workflows woven into real product UX — intelligence that feels invisible.",
    progress: 0.74,
    state: "active" as const,
  },
];

export function Capabilities() {
  return (
    <section
      id="capabilities"
      className="relative scroll-mt-[70px] overflow-hidden bg-raised px-5 py-24 sm:px-8 lg:px-16"
    >
      <div aria-hidden="true" className="grid-rule pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-[1280px]">
        <Reveal className="mb-14">
          <p className="font-data mb-3 text-xs uppercase tracking-[0.28em] text-hot">
            02 / 04 — Capabilities
          </p>
          <h2 className="font-display text-[clamp(44px,6vw,88px)] uppercase leading-[0.9] tracking-[-0.03em]">
            What I do
          </h2>
        </Reveal>

        <div className="grid gap-8 md:grid-cols-3">
          {items.map((item, i) => (
            <Reveal key={item.n} delay={i * 0.12} className="h-full">
              <div className="hairline shadow-panel flex h-full flex-col bg-float p-6">
                <p className="font-display mb-4 text-[46px] leading-none text-hot">{item.n}</p>
                <h3 className="mb-3 text-[22px] font-semibold text-ink">{item.title}</h3>
                <p className="mb-6 flex-1 text-[15px] leading-[1.7] text-ink-dim">{item.body}</p>
                <SectorBar progress={item.progress} state={item.state} />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
