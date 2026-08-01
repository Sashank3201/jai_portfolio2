import { site, liveSocials } from "../../content/site";

export function Footer() {
  const socials = liveSocials();

  return (
    <footer className="bg-carbon px-5 text-ink sm:px-8 lg:pl-[210px] lg:pr-16">
      <div aria-hidden="true" className="checkers h-2 w-full opacity-[0.07]" />
      <div className="font-data flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-[rgba(245,246,247,0.12)] py-7 text-[11px] uppercase tracking-[0.16em] text-ink-dim">
        <div className="flex items-center gap-3">
          <span className="font-display inline-flex h-8 w-8 items-center justify-center border border-[rgba(245,246,247,0.14)] text-sm text-ink">
            {site.initials}
          </span>
          <span>© {new Date().getFullYear()} {site.name}</span>
        </div>

        {/* Only links that point somewhere ever render. */}
        {socials.length > 0 && (
          <ul className="flex flex-wrap items-center gap-6">
            {socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="transition-colors duration-200 hover:text-livery focus-visible:text-livery"
                >
                  {social.label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        )}

        <a
          href="#top"
          className="transition-colors duration-200 hover:text-ink focus-visible:text-ink"
        >
          Back to top ▴
        </a>
      </div>
    </footer>
  );
}
