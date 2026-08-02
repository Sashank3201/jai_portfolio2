import { liveSocials, site } from "../content/site";
import { Reveal } from "../motion/Reveal";

/**
 * Contact.
 *
 * A link renders only when it points somewhere — earlier versions shipped
 * GitHub / LinkedIn / X as inert spans, which reads as an unfinished mockup.
 * With the URLs still blank, this section is currently just the email.
 */
export function Contact() {
  const socials = liveSocials();

  return (
    <section id="contact" className="scroll-mt-24 border-t border-line-soft py-24 sm:py-28">
      <div className="page">
        <div className="card relative overflow-hidden p-8 sm:p-12">
          <div aria-hidden="true" className="bloom pointer-events-none absolute inset-x-0 top-0 h-64 opacity-70" />

          <div className="relative">
            <p className="label text-muted">Contact</p>
            <Reveal>
              <h2 className="mt-4 max-w-[18ch] text-[clamp(26px,3.4vw,40px)] text-fg">
                Let's build something
              </h2>
              <p className="mt-4 max-w-[48ch] text-[16px] leading-[1.7] text-dim">
                I'm looking for a team where I can do this work properly. If that
                sounds like yours, say hello.
              </p>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {site.email && (
                  <a
                    href={`mailto:${site.email}`}
                    className="group inline-flex items-center gap-2 rounded-lg bg-white px-4.5 py-2.5 text-[14px] font-medium text-bg transition-opacity duration-200 hover:opacity-90"
                  >
                    {site.email}
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    >
                      →
                    </span>
                  </a>
                )}

                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-4.5 py-2.5 text-[14px] font-medium text-fg transition-colors duration-200 hover:border-muted"
                  >
                    {social.label}
                    <span aria-hidden="true" className="text-muted">
                      ↗
                    </span>
                  </a>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
