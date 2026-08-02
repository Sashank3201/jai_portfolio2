import { craft } from "../content/site";
import { Reveal } from "../motion/Reveal";

/**
 * What I do — three cards, no scores.
 *
 * Earlier versions rated these 0.92 / 0.86 / 0.74 on progress bars, which were
 * numbers nobody measured presented as if someone had. The third card also says
 * plainly that applied AI is something being learned rather than delivered.
 */
export function Craft() {
  return (
    <section id="craft" className="scroll-mt-24 border-t border-line-soft py-24 sm:py-28">
      <div className="page">
        <Reveal>
          <p className="label text-muted">What I do</p>
          <h2 className="mt-4 max-w-[22ch] text-[clamp(26px,3.4vw,38px)] text-fg">
            Three things, done properly
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {craft.map((item, i) => (
            <Reveal key={item.n} delay={i * 0.07}>
              <article className="card h-full p-6">
                <p className="label tabular text-accent">{item.n}</p>
                <h3 className="mt-4 text-[19px] text-fg">{item.title}</h3>
                <p className="mt-3 text-[15px] leading-[1.65] text-dim">{item.body}</p>
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {item.items.map((chip) => (
                    <li
                      key={chip}
                      className="rounded-md border border-line-soft bg-raised px-2.5 py-1 text-[12px] text-muted"
                    >
                      {chip}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
