import { Reveal } from "../motion/Reveal";

// Rendered as text, not links: the legacy markup pointed these at href="#".
// Real URLs turn them back into anchors.
const socials = ["GitHub", "LinkedIn", "X"];

export function Contact() {
  return (
    <section
      id="contact"
      className="relative scroll-mt-[70px] overflow-hidden bg-raised px-5 pb-24 pt-28 sm:px-8 lg:px-16"
    >
      <div aria-hidden="true" className="grid-rule pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-[1280px]">
        <Reveal className="max-w-[900px]">
          <p className="font-data mb-5 text-xs uppercase tracking-[0.28em] text-hot">
            04 / 04 — Contact
          </p>
          <h2 className="font-display text-[clamp(48px,8vw,128px)] uppercase leading-[1.05] tracking-[-0.03em]">
            Let’s build
            <br />
            something fast.
          </h2>
          <p className="mt-7 max-w-[52ch] text-[clamp(15px,1.4vw,19px)] leading-[1.6] text-ink-dim">
            Available for select frontend &amp; AI projects. Send the brief — I’ll reply
            with a plan.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <a
              href="mailto:hello@jaikarthik.design"
              className="shadow-signal inline-flex items-center gap-3 bg-hot px-8 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-ink transition-transform duration-150 hover:-translate-y-px active:translate-y-px"
            >
              hello@jaikarthik.design{" "}
              <span aria-hidden="true" className="font-data">
                ▸
              </span>
            </a>
            {/* ink-dim, not ink-faint: faint on raised is ~2.4:1 and fails AA. */}
            <div className="font-data flex gap-6 text-xs uppercase tracking-[0.16em] text-ink-dim">
              {socials.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
