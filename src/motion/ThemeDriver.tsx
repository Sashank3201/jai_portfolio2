import { useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useEffect, useState, type RefObject } from "react";
import { useReducedMotion } from "./useReducedMotion";

type Props = {
  /** The element spanning the day act — About through Work. */
  targetRef: RefObject<HTMLElement | null>;
};

/** Placeholder stops: strictly increasing, so useTransform is valid before the
 *  first measurement lands. */
const UNMEASURED: number[] = [0, 1, 2, 3];

/**
 * SPLIT LIVERY — the site's signature transition.
 *
 * Interpolates a single number, `--world` (0 = carbon night, 1 = paper day),
 * across four scroll stops: ramp up as the day act approaches, hold through it,
 * ramp back down as it leaves. Every semantic colour in theme.css is a
 * `color-mix(in oklab, …)` weighted by that number, so writing it cross-fades
 * the entire site — type, rules, panels, nav glass, shadows — in one stroke.
 *
 * Two deliberate choices:
 *
 * - The mix happens in CSS, in oklab. sRGB interpolation between #08090B and
 *   #F2EFE9 passes through a dead grey; oklab does not. And letting CSS do it
 *   means one `setProperty` per frame instead of eight.
 * - `--world` is written straight to the document element, never to React
 *   state. Nothing re-renders while you scroll.
 */
export function ThemeDriver({ targetRef }: Props) {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const [stops, setStops] = useState<number[]>(UNMEASURED);

  useEffect(() => {
    const element = targetRef.current;
    if (!element) return;

    const measure = () => {
      const rect = element.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const bottom = rect.bottom + window.scrollY;
      const vh = window.innerHeight;

      // The ramp is placed inside the window where the 118svh divider covers
      // the whole viewport, which is what makes the mid-transition mid-grey
      // unobservable. Each divider spans 1.18vh, so it fully covers the screen
      // for 0.18vh of scroll starting at its own top edge; a 0.13vh ramp fits
      // inside that with margin at both ends.
      //
      // Reduced motion compresses the ramp to nothing, so the world snaps.
      const ramp = reduced ? 1 : vh * 0.13;
      const dividerHeight = vh * 1.18;

      // Divider 1 sits immediately above the day act; divider 2 immediately below.
      const enter = top - dividerHeight + vh * 0.025;
      const exit = bottom + vh * 0.025;

      setStops([enter, enter + ramp, exit, exit + ramp]);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(document.documentElement);
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [targetRef, reduced]);

  const world = useTransform(scrollY, stops, [0, 1, 1, 0], { clamp: true });

  /**
   * Surfaces get the continuous value; text and rules get a hard step at the
   * halfway point. See the `--world-text` note in theme.css — a shared ramp
   * drives foreground and background through the same midpoint, where contrast
   * collapses to 1:1 and the headings disappear.
   */
  const write = (value: number) => {
    const root = document.documentElement.style;
    root.setProperty("--world", value.toFixed(4));
    root.setProperty("--world-text", value >= 0.5 ? "1" : "0");
  };

  useMotionValueEvent(world, "change", (value) => {
    if (stops === UNMEASURED) return;
    write(value);
  });

  // The `change` event only fires when scrollY moves. Landing mid-page on a
  // reload, or a resize that shifts the stops, both need an explicit sync.
  useEffect(() => {
    if (stops === UNMEASURED) return;
    write(world.get());
  }, [stops, world]);

  // The browser chrome should follow the world too.
  useMotionValueEvent(world, "change", (value) => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = value > 0.5 ? "#F2EFE9" : "#08090B";
  });

  return null;
}
