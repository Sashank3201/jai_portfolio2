const links = [
  { href: "#about", label: "About" },
  { href: "#capabilities", label: "Expertise" },
  { href: "#work", label: "Work" },
];

export function Nav() {
  return (
    <div className="border-b border-[rgba(242,244,247,0.08)] bg-[rgba(11,13,16,0.82)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-5 px-5 py-3 sm:px-8 lg:px-16">
        <a href="#top" className="flex items-center gap-3">
          <span className="font-display inline-flex h-9 w-9 items-center justify-center bg-ink text-base text-carbon">
            JK
          </span>
          <span className="leading-tight">
            <span className="block text-[13px] font-semibold uppercase tracking-[0.13em] text-ink">
              Jai Karthik
            </span>
            <span className="font-data block text-[10px] uppercase tracking-[0.22em] text-ink-dim">
              Frontend × AI
            </span>
          </span>
        </a>
        <nav className="font-data flex flex-wrap items-center justify-end gap-4 text-xs uppercase tracking-[0.16em] sm:gap-6">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="hidden text-ink-dim transition-colors duration-200 hover:text-hot focus-visible:text-hot sm:inline"
            >
              {l.label}
            </a>
          ))}
          <a
            href="#contact"
            className="shadow-signal inline-flex items-center gap-2 bg-hot px-4 py-2 tracking-[0.14em] text-ink transition-transform duration-150 hover:-translate-y-px active:translate-y-px"
          >
            Hire me <span aria-hidden="true">▸</span>
          </a>
        </nav>
      </div>
    </div>
  );
}
