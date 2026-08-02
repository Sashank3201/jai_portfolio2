import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { sessions } from "../../content/sessions";
import { site } from "../../content/site";
import { duration, ease } from "../../motion/tokens";
import { useActiveSection } from "../../motion/useActiveSection";
import { useReducedMotion } from "../../motion/useReducedMotion";
import { Magnetic } from "../ui/Magnetic";

const ids = sessions.map((s) => s.id);
// The tower shows all eight acts; the top bar would not fit them. `inNav` picks
// the four worth surfacing. The mobile panel still lists everything.
const navLinks = sessions.filter((s) => s.inNav);
const menu = sessions.filter((s) => s.id !== "top");

export function Nav() {
  const active = useActiveSection(ids);
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Escape closes the panel and returns focus to the control that opened it.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="border-b border-rule bg-bg/80 backdrop-blur-xl">
      <div className="rail flex items-center justify-between gap-5 py-3">
        <a href="#top" className="flex items-center gap-3">
          {/* Outlined, not a filled red block. With the CTA two elements away,
              two solid red rectangles in one bar spends the accent twice. */}
          <span className="font-display inline-flex h-9 w-9 items-center justify-center border border-fg/30 text-base text-fg">
            {site.initials}
          </span>
          {/* Hidden on the narrowest phones: with the CTA and the menu toggle
              it left the button no room and wrapped "Hire me" onto two lines. */}
          <span className="hidden leading-tight sm:block">
            <span className="block text-[13px] font-semibold uppercase tracking-[0.13em] text-fg">
              {site.name}
            </span>
            <span className="font-data block text-[10px] uppercase tracking-[0.22em] text-fg-dim">
              {site.role}
            </span>
          </span>
        </a>

        <nav className="flex items-center gap-2 sm:gap-6">
          {/* Desktop: session links with an underline that slides between them. */}
          <ul className="font-data hidden items-center gap-6 text-xs uppercase tracking-[0.16em] md:flex">
            {navLinks.map((session) => (
              <li key={session.id} className="relative">
                <a
                  href={`#${session.id}`}
                  aria-current={active === session.id ? "true" : undefined}
                  className={`transition-colors duration-200 hover:text-livery focus-visible:text-livery ${
                    active === session.id ? "text-fg" : "text-fg-dim"
                  }`}
                >
                  {session.short}
                </a>
                {active === session.id && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute -bottom-1.5 left-0 h-[2px] w-full bg-livery"
                    transition={{ duration: duration.standard, ease: ease.entrance }}
                  />
                )}
              </li>
            ))}
          </ul>

          <Magnetic>
            <a
              href="#contact"
              className="font-data shadow-signal inline-flex items-center gap-2 whitespace-nowrap bg-livery px-4 py-2 text-xs uppercase tracking-[0.14em] text-white"
            >
              Hire me <span aria-hidden="true">▸</span>
            </a>
          </Magnetic>

          {/* Mobile: the section menu the previous build simply did not have —
              its links were `hidden … sm:inline`, so a phone had no way to
              reach a section except by scrolling. */}
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="session-menu"
            className="hairline relative flex h-9 w-9 items-center justify-center md:hidden"
          >
            <span className="sr-only">{open ? "Close session menu" : "Open session menu"}</span>
            <span aria-hidden="true" className="flex h-[11px] w-4 flex-col justify-between">
              <motion.span
                className="block h-[1.5px] w-full bg-fg"
                animate={open ? { rotate: 45, y: 4.75 } : { rotate: 0, y: 0 }}
                transition={{ duration: reduced ? 0 : duration.micro, ease: ease.entrance }}
              />
              <motion.span
                className="block h-[1.5px] w-full bg-fg"
                animate={open ? { opacity: 0 } : { opacity: 1 }}
                transition={{ duration: reduced ? 0 : duration.micro }}
              />
              <motion.span
                className="block h-[1.5px] w-full bg-fg"
                animate={open ? { rotate: -45, y: -4.75 } : { rotate: 0, y: 0 }}
                transition={{ duration: reduced ? 0 : duration.micro, ease: ease.entrance }}
              />
            </span>
          </button>
        </nav>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="session-menu"
            initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduced ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0.15 : duration.standard, ease: ease.entrance }}
            className="overflow-hidden border-t border-rule md:hidden"
          >
            <ul className="rail py-2">
              {menu.map((session) => (
                <li key={session.id} className="border-b border-rule last:border-b-0">
                  <a
                    href={`#${session.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active === session.id ? "true" : undefined}
                    className="flex items-baseline gap-4 py-3"
                  >
                    <span
                      className={`font-tower text-[17px] ${
                        active === session.id ? "text-livery" : "text-fg-dim"
                      }`}
                    >
                      {session.pos}
                    </span>
                    <span className="font-data text-xs uppercase tracking-[0.2em] text-fg">
                      {session.label}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
