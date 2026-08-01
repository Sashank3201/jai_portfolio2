import { work } from "../content/work";
import { Reveal } from "../motion/Reveal";

export function Work() {
  return (
    <section id="work" className="relative scroll-mt-[70px] px-5 py-24 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-[1280px]">
        <Reveal className="mb-14 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="font-data mb-3 text-xs uppercase tracking-[0.28em] text-hot">
              03 / 04 — Selected Work
            </p>
            <h2 className="font-display text-[clamp(44px,6vw,88px)] uppercase leading-[0.9] tracking-[-0.03em]">
              Work
            </h2>
          </div>
          <p className="font-data max-w-[280px] text-right text-[11px] uppercase tracking-[0.16em] text-ink-dim">
            Placeholder entries — swap in real case studies from content/work.ts
          </p>
        </Reveal>

        {/* Grid, not flex-wrap: a trailing card on a short row must keep its
            column width instead of stretching to fill the row. */}
        <div className="grid gap-6 sm:grid-cols-2 lg:gap-9">
          {work.map((item, i) => (
            <Reveal key={item.slug} delay={i * 0.12} className="h-full">
              <article className="hairline shadow-panel group h-full bg-raised p-4">
                <div className="hairline relative mb-4 aspect-video overflow-hidden bg-float">
                  <img
                    src={item.cover.src}
                    alt={item.cover.alt}
                    width={item.cover.w}
                    height={item.cover.h}
                    className="h-full w-full object-cover transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  {/* Two layers, per the project image rule: a multiply colour
                      treatment pulls the image into the carbon world, then a
                      gradient seats it against the card below. */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-carbon/40 mix-blend-multiply"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/25 to-transparent"
                  />
                  <span className="font-data absolute left-2.5 top-2.5 z-[2] bg-ink px-2 py-1 text-[10px] tracking-[0.16em] text-carbon">
                    {item.index}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[20px] font-semibold text-ink">{item.title}</h3>
                  <span className="font-data text-[11px] text-ink-dim">{item.year}</span>
                </div>
                <p className="font-data mt-2 text-[11px] uppercase tracking-[0.1em] text-hot">
                  {item.category}
                </p>
                <p className="mt-3 text-[14px] leading-[1.7] text-ink-dim">{item.summary}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
