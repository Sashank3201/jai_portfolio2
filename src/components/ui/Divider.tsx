import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { useReducedMotion } from "../../motion/useReducedMotion";

type Props = {
  src: string;
  alt: string;
  /** Shown small and quiet. Use it to keep the imagery honestly labelled. */
  caption?: string;
  className?: string;
};

/**
 * Full-bleed atmospheric band between acts.
 *
 * Duotone, never a raw JPEG: the image supplies luminance only
 * (`mix-blend-mode: luminosity`) over a livery-red field, so the photography
 * belongs to the palette instead of sitting on top of it.
 *
 * These bands are also where the world inversion happens, so they double as the
 * transition's cover — the eye is on a moving image while the page changes
 * colour underneath it.
 */
export function Divider({ src, alt, caption, className }: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  // The image travels further than its frame, which is what makes the band read
  // as depth rather than as a static strip.
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.12, 1.02, 1.12]);

  return (
    <div
      ref={ref}
      data-divider="true"
      className={`bleed relative isolate overflow-hidden bg-carbon ${className ?? ""}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(105deg,#08090B_0%,#A30400_58%,#E10600_100%)]"
      />
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover mix-blend-luminosity"
        style={reduced ? undefined : { y, scale }}
      />
      {/* Seats the band against whichever world sits above and below it. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-bg),transparent_28%,transparent_72%,var(--color-bg))]"
      />
      <div aria-hidden="true" className="grid-rule absolute inset-0 opacity-40" />

      {/* Taller than the viewport on purpose. The world inversion runs while
          this band is the only thing on screen, so the moment when surfaces sit
          at mid-grey — where neither light nor dark text has contrast — is
          never actually visible. tools/verify-motion.mjs asserts exactly that.
          Left padding clears the fixed timing tower on lg. */}
      <div className="relative flex h-[118svh] min-h-[420px] flex-col justify-end px-5 pb-6 sm:px-8 lg:pl-[210px] lg:pr-16">
        {caption && (
          // Sticky so the label stays with the image across the long band
          // instead of waiting at the very bottom. Carries its own dark chip:
          // the duotone runs from near-black to near-white, so no single text
          // colour is legible against all of it.
          <p className="font-data sticky bottom-6 w-fit max-w-[42ch] bg-carbon/70 px-2.5 py-1.5 text-[10px] uppercase leading-relaxed tracking-[0.2em] text-ink backdrop-blur-sm">
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}
