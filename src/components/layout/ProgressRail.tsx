import { motion, useScroll, useTransform, type MotionValue } from "motion/react";

export const sectionIds = ["about", "capabilities", "work", "contact"] as const;

/**
 * Sector-timing rail. Decorative — the scroll position it reports is already
 * available to assistive tech through the document itself, so it is aria-hidden
 * rather than duplicated as a progressbar.
 * Uses Motion's rAF-batched useScroll; no raw scroll listener.
 */
export function ProgressRail() {
  const { scrollYProgress } = useScroll();

  return (
    <div aria-hidden="true" className="flex h-[2px] w-full gap-[2px] bg-float">
      {sectionIds.map((id, i) => (
        <Segment key={id} progress={scrollYProgress} index={i} count={sectionIds.length} />
      ))}
    </div>
  );
}

function Segment({
  progress,
  index,
  count,
}: {
  progress: MotionValue<number>;
  index: number;
  count: number;
}) {
  // Each segment fills across its own slice of the total scroll range.
  const scaleX = useTransform(progress, [index / count, (index + 1) / count], [0, 1], {
    clamp: true,
  });

  return (
    <div data-testid="rail-segment" className="relative h-full flex-1 overflow-hidden">
      <motion.div className="h-full w-full origin-left bg-hot" style={{ scaleX }} />
    </div>
  );
}
