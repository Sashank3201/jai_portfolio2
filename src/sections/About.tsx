import { site } from "../content/site";
import { ClipReveal } from "../motion/ClipReveal";
import { Reveal } from "../motion/Reveal";

/**
 * Formation Lap — the day act opens.
 *
 * Layout deliberately breaks from every other section: an asymmetric editorial
 * split with the figure bleeding into the left gutter, no cards, no grid of
 * boxes. The previous build ran the identical eyebrow-heading-cardgrid template
 * five times, which is most of why it read as a template.
 */
export function About() {
  return (
    <section
      id="about"
      className="relative scroll-mt-24 px-5 pb-28 pt-24 sm:px-8 lg:pl-[210px] lg:pr-16"
    >
      <div className="mx-auto max-w-[1560px]">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* --- Figure: oversized and captioned honestly ---------------- */}
          {/* No negative left margin: the timing tower occupies the first
              210px of the viewport on lg, and bleeding into it put the artwork
              underneath the session list. */}
          <Reveal className="lg:col-span-5">
            <figure className="relative">
              <div className="hairline shadow-panel relative aspect-[4/5] overflow-hidden bg-panel">
                <img
                  src="/uploads/pasted-1784802537192-0.png"
                  alt="Illustration of a lone cloaked figure between mountain cliffs, arms raised"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-bg),transparent_46%)] opacity-70"
                />
                <div aria-hidden="true" className="grid-fine absolute inset-0 opacity-30" />
                <span className="font-data absolute left-0 top-0 bg-livery px-2.5 py-1.5 text-[9px] tracking-[0.2em] text-white">
                  FIG.01
                </span>
              </div>
              {/* The previous build shipped this image with alt="Jai Karthik".
                  It is not a portrait, and labelling it as one was the kind of
                  small dishonesty that makes a whole page feel fake. */}
              <figcaption className="font-data mt-3 text-[9px] uppercase tracking-[0.2em] text-fg-dim">
                Artwork — portrait slot open
              </figcaption>
            </figure>
          </Reveal>

          {/* --- Copy ---------------------------------------------------- */}
          <div className="lg:col-span-7">
            <Reveal>
              <p className="font-data mb-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-livery">
                <span aria-hidden="true" className="h-px w-10 bg-livery" />
                01 — Formation Lap
              </p>
            </Reveal>

            <ClipReveal
              lines={["Who's", "driving"]}
              className="font-display uppercase leading-[0.86] tracking-[-0.035em]"
              lineClassName="text-[clamp(46px,7.2vw,116px)]"
            />

            <Reveal delay={0.12} className="mt-9 max-w-[62ch]">
              <p className="text-[clamp(18px,1.7vw,25px)] font-semibold leading-[1.45] text-fg">
                {site.bio.lead}
              </p>
              {site.bio.body.map((paragraph) => (
                <p key={paragraph} className="mt-5 text-[16px] leading-[1.75] text-fg-dim">
                  {paragraph}
                </p>
              ))}
            </Reveal>

            {/* Driver card — facts only, no invented metrics. */}
            <Reveal delay={0.2} className="mt-12">
              <dl className="font-data grid max-w-[62ch] grid-cols-2 gap-x-8 gap-y-6 border-t border-rule pt-7 text-[11px] uppercase tracking-[0.18em] sm:grid-cols-3">
                <Fact label="Number">
                  <span className="font-tower text-[30px] leading-none text-livery">01</span>
                </Fact>
                <Fact label="Based">{site.based}</Fact>
                <Fact label="Discipline">Frontend × AI</Fact>
                <Fact label="Toolchain">React · TS · Motion</Fact>
                <Fact label="Team radio">
                  {site.email ? "Open" : "Closed"}
                </Fact>
                <Fact label="Status" accent>
                  Green
                </Fact>
              </dl>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

function Fact({
  label,
  children,
  accent,
}: {
  label: string;
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div>
      <dt className="mb-2 text-[9px] tracking-[0.26em] text-fg-dim opacity-70">{label}</dt>
      <dd className={`text-[12px] tracking-[0.12em] ${accent ? "text-signal" : "text-fg"}`}>
        {children}
      </dd>
    </div>
  );
}
