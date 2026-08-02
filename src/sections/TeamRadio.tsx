import { motion } from "motion/react";
import { useState } from "react";
import { SectionHead } from "../components/ui/SectionHead";
import { radio } from "../content/site";
import { Reveal } from "../motion/Reveal";
import { duration, ease } from "../motion/tokens";
import { useReducedMotion } from "../motion/useReducedMotion";

/**
 * Team Radio — short Q&A.
 *
 * Built in the Setup Sheet's ruled-row language rather than as cards, so the
 * two sections rhyme instead of competing.
 *
 * The disclosure is a real one: `aria-expanded` and `aria-controls` on the
 * button, the panel labelled by it, and the whole row is the trigger so the hit
 * target matches what looks clickable.
 */
export function TeamRadio() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="radio" className="rail relative scroll-mt-24 py-24 sm:py-28">
      <SectionHead
        id="radio"
        lines={["Team", "radio"]}
        aside={
          <p className="font-data max-w-[28ch] text-[10px] uppercase leading-relaxed tracking-[0.18em] text-fg-dim">
            The questions I'd ask if I were on the other side of the table.
          </p>
        }
        className="mb-12"
      />

      <ul className="border-t border-rule">
        {radio.map((item, i) => {
          const isOpen = open === i;
          const panelId = `radio-panel-${i}`;
          const buttonId = `radio-button-${i}`;

          return (
            <li key={item.q} className="border-b border-rule">
              <Reveal delay={i * 0.05}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="group flex w-full items-baseline gap-5 py-6 text-left sm:gap-8"
                  >
                    <span className="font-tower shrink-0 text-[15px] leading-none text-fg-dim transition-colors duration-300 group-hover:text-livery">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 text-[clamp(17px,1.9vw,23px)] font-semibold leading-snug text-fg">
                      {item.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-data shrink-0 text-[15px] text-fg-dim transition-transform duration-300"
                      style={{ transform: isOpen ? "rotate(45deg)" : "none" }}
                    >
                      +
                    </span>
                  </button>
                </h3>
              </Reveal>

              <motion.div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                initial={false}
                animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                transition={{
                  duration: reduced ? 0.15 : duration.standard,
                  ease: ease.entrance,
                }}
                className="overflow-hidden"
              >
                <p className="max-w-[62ch] pb-7 pl-10 text-[15px] leading-[1.75] text-fg-dim sm:pl-[3.25rem]">
                  {item.a}
                </p>
              </motion.div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
