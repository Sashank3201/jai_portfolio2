import { SectionHead } from "../components/ui/SectionHead";
import { garage, stack } from "../content/site";
import { Reveal } from "../motion/Reveal";

/**
 * In the Garage — what's happening right now.
 *
 * Present tense on purpose. A "recent work" section with nothing shipped would
 * have to be invented; "currently building / learning / reading" is the same
 * signal told truthfully, and it dates itself honestly rather than pretending
 * to a history.
 */
export function Garage() {
  return (
    <section
      id="garage"
      className="rail relative scroll-mt-24 overflow-hidden bg-bg-2 py-24 sm:py-28"
    >
      <div aria-hidden="true" className="grid-rule pointer-events-none absolute inset-0 opacity-50" />

      <div className="relative">
        <SectionHead
          id="garage"
          lines={["Right", "now"]}
          aside={
            <p className="font-data max-w-[26ch] text-[10px] uppercase leading-relaxed tracking-[0.18em] text-fg-dim">
              Present tense — not a history. Updated as it changes.
            </p>
          }
          className="mb-12"
        />

        <div className="grid gap-4 md:grid-cols-3">
          {garage.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.08} className="h-full">
              <article className="hairline shadow-panel flex h-full flex-col bg-panel p-6">
                <p className="font-data text-[10px] uppercase tracking-[0.24em] text-livery">
                  {item.label}
                </p>
                <h3 className="mt-4 text-[19px] font-semibold leading-snug text-fg">
                  {item.title}
                </h3>
                <p className="mt-3 flex-1 text-[15px] leading-[1.7] text-fg-dim">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.24}>
          <div className="mt-10 border-t border-rule pt-8">
            <p className="font-data mb-4 text-[10px] uppercase tracking-[0.24em] text-fg-dim">
              Toolbox
            </p>
            <ul className="flex flex-wrap gap-2">
              {stack.map((tool) => (
                <li
                  key={tool}
                  className="font-data hairline bg-panel px-3 py-1.5 text-[11px] tracking-[0.06em] text-fg-dim"
                >
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
