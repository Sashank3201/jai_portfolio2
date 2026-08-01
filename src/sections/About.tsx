import { Reveal } from "../motion/Reveal";

const groups = [
  { key: "A — Design", items: ["UI / UX", "Design Systems", "Motion", "Prototyping"] },
  {
    key: "B — Frontend",
    items: ["React", "TypeScript", "Tailwind", "Animation", "Accessibility"],
  },
  {
    key: "C — Applied AI",
    items: ["LLM Integration", "Prompt Design", "Agentic UX", "AI Tooling"],
  },
];

export function About() {
  return (
    <section
      id="about"
      className="relative scroll-mt-[70px] border-t border-[rgba(242,244,247,0.08)] px-5 py-24 sm:px-8 lg:px-16"
    >
      <div className="mx-auto max-w-[1280px]">
        <Reveal className="mb-14">
          <p className="font-data mb-3 text-xs uppercase tracking-[0.28em] text-hot">
            01 / 04 — Profile
          </p>
          <h2 className="font-display text-[clamp(44px,6vw,88px)] uppercase leading-[0.9] tracking-[-0.03em]">
            About
          </h2>
        </Reveal>

        <div className="flex flex-wrap gap-10 lg:gap-16">
          <div className="flex min-w-[300px] flex-1 flex-wrap gap-8">
            <Reveal className="w-[200px] shrink-0">
              <div className="hairline shadow-panel relative aspect-[3/4] overflow-hidden bg-raised">
                <img
                  src="uploads/pasted-1784802537192-0.png"
                  alt="Jai Karthik"
                  className="h-full w-full object-cover object-[50%_40%]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-carbon/70 to-transparent"
                />
                <span className="font-data absolute left-0 top-0 bg-ink px-2 py-1 text-[9px] tracking-[0.16em] text-carbon">
                  JK
                </span>
                <span className="font-data absolute bottom-2 right-2 bg-carbon/70 px-2 py-1 text-[9px] tracking-[0.16em] text-ink">
                  FIG.02
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="min-w-[260px] flex-1">
              <p className="mb-5 text-[clamp(17px,1.5vw,21px)] font-semibold leading-[1.6] text-ink">
                I’m a frontend designer who builds what I design — where interface craft
                meets applied AI.
              </p>
              <p className="mb-4 text-[15px] leading-[1.7] text-ink-dim">
                I turn complex, data‑heavy systems into interfaces that feel fast, precise,
                and effortless. From design systems and motion to shipping production
                React, I obsess over the details most people never notice — and the speed
                everyone feels.
              </p>
              <p className="text-[15px] leading-[1.7] text-ink-dim">
                Lately that means weaving LLM‑powered features and agentic workflows into
                real product UX, without losing the human touch.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.2} className="min-w-[280px] flex-1">
            <p className="font-data mb-5 border-b border-[rgba(242,244,247,0.08)] pb-3 text-[11px] uppercase tracking-[0.24em] text-ink-dim">
              Capability Index
            </p>
            <div className="flex flex-col gap-6">
              {groups.map((g) => (
                <div key={g.key}>
                  <p className="font-data mb-3 text-[11px] uppercase tracking-[0.16em] text-hot">
                    {g.key}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {g.items.map((item) => (
                      <span
                        key={item}
                        className="font-data hairline bg-raised px-3 py-1.5 text-[11px] text-ink-dim"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
