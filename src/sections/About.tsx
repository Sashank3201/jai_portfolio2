import { site, stack } from "../content/site";
import { Reveal } from "../motion/Reveal";

/**
 * About + stack, in one section.
 *
 * Deliberately short. There is no shipped work to write case studies about, so
 * padding this out with invented history would be the same mistake the four
 * fake project cards were.
 *
 * The portrait slot is left empty and labelled rather than filled with unrelated
 * artwork — an earlier version shipped a stock illustration of a cloaked figure
 * with `alt="Jai Karthik"`, which is exactly the kind of small dishonesty that
 * makes a whole page feel fake.
 */
export function About() {
  return (
    <section id="about" className="scroll-mt-24 border-t border-line-soft py-24 sm:py-28">
      <div className="page">
        <div className="grid gap-12 md:grid-cols-[minmax(0,1fr)_320px] md:gap-16">
          <div>
            <Reveal>
              <p className="label text-muted">About</p>
              <h2 className="mt-4 max-w-[20ch] text-[clamp(26px,3.4vw,38px)] text-fg">
                Building things I'd want to use
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              {site.about.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-6 max-w-[62ch] text-[16px] leading-[1.7] text-dim"
                >
                  {paragraph}
                </p>
              ))}
            </Reveal>
          </div>

          <Reveal delay={0.14}>
            <div className="card p-6">
              <p className="label text-muted">Stack</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {stack.map((tool) => (
                  <li
                    key={tool}
                    className="rounded-md border border-line-soft bg-raised px-2.5 py-1 text-[12px] text-dim"
                  >
                    {tool}
                  </li>
                ))}
              </ul>

              <dl className="mt-7 space-y-3 border-t border-line-soft pt-6 text-[13px]">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted">Based</dt>
                  <dd className="text-fg">{site.based}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted">Status</dt>
                  <dd className="text-positive">{site.status}</dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
