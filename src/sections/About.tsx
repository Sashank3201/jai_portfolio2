import { LocalClock } from "../components/telemetry/SessionClock";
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
      className="rail relative scroll-mt-24 pb-28 pt-24"
    >
      <div>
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

            {/* Second plate, relocated from the hero. The Monument dropped the
                framed figure to buy its negative space; the drawing belongs
                here anyway, beside the copy that explains the approach. */}
            <figure className="relative mt-8">
              <div className="hairline relative aspect-[16/10] overflow-hidden bg-panel">
                <div aria-hidden="true" className="grid-fine absolute inset-0 opacity-40" />
                <img
                  src="/uploads/pasted-1784785851193-0.png"
                  alt="Technical drawing of a Formula 1 car, side elevation"
                  loading="lazy"
                  decoding="async"
                  // A deliberate detail crop, biased to the construction
                  // linework. The source is a 736×1307 portrait sheet; shown
                  // whole in a landscape plate it letterboxes down to a stamp.
                  className="absolute inset-0 h-full w-full object-cover object-[50%_36%]"
                />
                <span className="font-data absolute bottom-2 right-2.5 text-[9px] tracking-[0.2em] text-fg-dim">
                  FIG.02 · DETAIL
                </span>
              </div>
              <figcaption className="font-data mt-3 text-[9px] uppercase tracking-[0.2em] text-fg-dim">
                Reference drawing — atmosphere, not portfolio work
              </figcaption>
            </figure>
          </Reveal>

          {/* --- Copy ---------------------------------------------------- */}
          <div className="lg:col-span-7">
            <Reveal>
              <p className="font-data mb-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-fg-dim">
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
              {/* Relocated from the hero. The Monument keeps only the name and
                  one role line, so the positioning statement lives here now,
                  where there is room to read it. */}
              <p className="mb-8 max-w-[54ch] border-l-2 border-livery pl-5 text-[clamp(15px,1.2vw,17px)] leading-[1.7] text-fg-dim">
                {site.tagline}
              </p>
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
                  <span className="font-tower text-[30px] leading-none text-fg">01</span>
                </Fact>
                <Fact label="Based">{site.based}</Fact>
                <Fact label="Discipline">Frontend × AI</Fact>
                <Fact label="Toolchain">React · TS · Motion</Fact>
                {/* The hero's telemetry cluster shrank to one value, so the
                    local clock lives here — still live, still claiming nothing. */}
                <Fact label="Local">
                  <LocalClock />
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
