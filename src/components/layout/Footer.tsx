import { liveSocials, site } from "../../content/site";

export function Footer() {
  const socials = liveSocials();

  return (
    <footer className="border-t border-line-soft py-10">
      <div className="page flex flex-wrap items-center justify-between gap-x-8 gap-y-4 text-[13px] text-muted">
        <span>
          © {new Date().getFullYear()} {site.name}
        </span>

        {socials.length > 0 && (
          <ul className="flex flex-wrap items-center gap-5">
            {socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="transition-colors duration-200 hover:text-fg"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        )}

        <a href="#top" className="transition-colors duration-200 hover:text-fg">
          Back to top
        </a>
      </div>
    </footer>
  );
}
