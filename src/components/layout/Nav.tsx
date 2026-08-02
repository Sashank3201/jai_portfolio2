import { useEffect, useState } from "react";
import { site } from "../../content/site";

const links = [
  { href: "#craft", label: "What I do" },
  { href: "#about", label: "About" },
];

/**
 * Slim nav.
 *
 * The previous one was a cramped block — a filled red logo tile, a two-line
 * name-and-role stack, four uppercase session links and a red CTA, all fighting
 * inside 61px. This is a mark, two links, one button.
 *
 * It only grows a border and a backdrop once the page has scrolled, so the top
 * of the page reads as one uninterrupted surface.
 */
export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? "border-b border-line-soft bg-bg/80 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <nav className="page flex h-16 items-center justify-between gap-6">
        <a href="#top" className="flex items-center gap-2.5 text-[14px] font-medium text-fg">
          <span className="grid h-7 w-7 place-items-center rounded-md border border-line bg-surface text-[11px] text-dim">
            {site.initials}
          </span>
          {site.name}
        </a>

        <div className="flex items-center gap-1">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hidden rounded-lg px-3 py-2 text-[14px] text-dim transition-colors duration-200 hover:text-fg sm:inline-block"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contact"
            className="ml-1 rounded-lg border border-line bg-surface px-3.5 py-2 text-[14px] font-medium text-fg transition-colors duration-200 hover:border-muted"
          >
            Contact
          </a>
        </div>
      </nav>
    </header>
  );
}
