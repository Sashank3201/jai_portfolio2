import { motion, useInView } from "motion/react";
import { useRef, type ElementType } from "react";
import { duration, ease, reducedDuration, stagger } from "./tokens";
import { useReducedMotion } from "./useReducedMotion";

type Props = {
  /** One entry per rendered line. Lines are explicit rather than measured:
   *  auto-detecting wraps costs a layout pass per resize and gets it wrong at
   *  the exact clamp() breakpoints where the display type changes size. */
  lines: string[];
  as?: ElementType;
  className?: string;
  lineClassName?: string;
  /** Paints the final line in livery red.
   *  A prop rather than a `last:` variant in `lineClassName`: each line's span
   *  is the only child of its own mask, so `last:` matches every line and turns
   *  the whole heading red. */
  accentLast?: boolean;
  delay?: number;
};

/**
 * Per-line clipped heading reveal — each line rises out from behind a mask.
 *
 * Per line, not per character: at 190px a character-split heading is a hundred
 * extra composited layers and reads as a gimmick.
 *
 * The trigger is one `useInView` on the heading itself rather than
 * `whileInView` on each line. That is deliberate and was a bug fix: each line's
 * inner span starts translated a full 110% *below* its mask, so it can sit
 * outside the viewport while the heading is plainly on screen — and a line that
 * never reports as in-view never animates, leaving the heading permanently
 * hidden behind its own mask. Observing the container instead removes the
 * circularity entirely, and costs one observer per heading instead of one per
 * line.
 */
export function ClipReveal({
  lines,
  as: Tag = "h2",
  className,
  lineClassName,
  accentLast,
  delay = 0,
}: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });

  const lineClass = (i: number) =>
    `block ${lineClassName ?? ""} ${
      accentLast && i === lines.length - 1 ? "text-livery" : ""
    }`.trim();

  if (reduced) {
    // No mask at all: a clip that never animates can shave descenders, and the
    // whole point of this path is that nothing moves.
    return (
      <motion.div
        ref={ref as React.RefObject<HTMLDivElement>}
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: reducedDuration }}
      >
        <Tag className={className}>
          {lines.map((line, i) => (
            <span key={line} className={lineClass(i)}>
              {line}
            </span>
          ))}
        </Tag>
      </motion.div>
    );
  }

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        // The mask. A little bottom padding so a descender on the last line is
        // not shaved once the animation settles.
        <span key={line} className="block overflow-hidden pb-[0.08em]">
          {/* No manual will-change: Motion adds it for the transform it is
              animating and drops it on completion, which is exactly the
              add-on-start / remove-on-finish rule. Hard-coding the class would
              pin the compositor layer forever. */}
          <motion.span
            className={lineClass(i)}
            initial={{ y: "110%" }}
            animate={inView ? { y: "0%" } : { y: "110%" }}
            transition={{
              duration: duration.sectional,
              ease: ease.entrance,
              delay: delay + i * stagger * 1.6,
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
