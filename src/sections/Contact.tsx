import { Magnetic } from "../components/ui/Magnetic";
import { liveSocials, site } from "../content/site";
import { ClipReveal } from "../motion/ClipReveal";
import { Reveal } from "../motion/Reveal";

/**
 * Podium — the night act returns.
 *
 * Deliberately the emptiest section on the page: one enormous line of type and
 * a single action. Everything before it is dense, so the ending earns its
 * space.
 */
export function Contact() {
  const socials = liveSocials();

  return (
    <section
      id="contact"
      className="relative isolate scroll-mt-24 overflow-hidden bg-carbon px-5 pb-24 pt-32 text-ink sm:px-8 lg:pl-[210px] lg:pr-16"
    >
      <div aria-hidden="true" className="grid-rule absolute inset-0 opacity-50" />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(90%_70%_at_18%_0%,rgba(225,6,0,0.16)_0%,transparent_58%)]"
      />
      <div aria-hidden="true" className="grain absolute inset-0 opacity-50" />

      <div className="relative mx-auto max-w-[1560px]">
        <Reveal>
          <p className="font-data mb-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-livery">
            <span aria-hidden="true" className="h-px w-10 bg-livery" />
            04 — Podium
          </p>
        </Reveal>

        <ClipReveal
          lines={["Let's build", "something fast."]}
          accentLast
          className="font-display uppercase leading-[0.9] tracking-[-0.035em]"
          lineClassName="text-[clamp(38px,7.6vw,134px)]"
        />

        <Reveal delay={0.18} className="mt-10 max-w-[54ch]">
          <p className="text-[clamp(16px,1.5vw,20px)] leading-[1.65] text-ink-dim">
            {site.availability}. Send the brief — I'll reply with a plan.
          </p>
        </Reveal>

        <Reveal delay={0.26} className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6">
          {site.email && (
            <Magnetic>
              <a
                href={`mailto:${site.email}`}
                className="group shadow-signal inline-flex items-center gap-3 bg-livery px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.14em] text-white"
              >
                {site.email}
                <span
                  aria-hidden="true"
                  className="font-data inline-block transition-transform duration-200 group-hover:translate-x-1"
                >
                  ▸
                </span>
              </a>
            </Magnetic>
          )}

          {/* A link renders only when it points somewhere. The previous build
              shipped GitHub / LinkedIn / X as inert <span>s, which reads as an
              unfinished mockup. */}
          {socials.length > 0 && (
            <ul className="font-data flex flex-wrap gap-7 text-[11px] uppercase tracking-[0.18em]">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="border-b border-[rgba(245,246,247,0.24)] pb-1 text-ink-dim transition-colors duration-200 hover:border-livery hover:text-ink focus-visible:text-ink"
                  >
                    {social.label} <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={0.34}>
          <div aria-hidden="true" className="checkers mt-20 h-4 w-full opacity-[0.09]" />
        </Reveal>
      </div>
    </section>
  );
}
