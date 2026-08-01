import { useAnimationFrame } from "motion/react";
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { smoothScroll } from "./tokens";
import { useReducedMotion } from "./useReducedMotion";

/**
 * Inertial scroll. Mount exactly once, above everything.
 *
 * Two things make this safe to combine with Motion:
 *
 * 1. Lenis is driven from `useAnimationFrame` — Motion's own rAF loop — rather
 *    than opening a second requestAnimationFrame. One loop, one layout pass.
 * 2. Lenis scrolls the real document, so native scroll events still fire and
 *    Motion's rAF-batched `useScroll` stays in sync for free. No manual
 *    bridging, no `scrollerProxy`.
 *
 * Under prefers-reduced-motion the instance is *destroyed*, not merely set to
 * zero duration — inertia is the thing being objected to, and a 0ms Lenis
 * still intercepts wheel events and still overrides native scrollbar feel.
 */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;

    const instance = new Lenis({
      lerp: smoothScroll.lerp,
      wheelMultiplier: smoothScroll.wheelMultiplier,
      touchMultiplier: smoothScroll.touchMultiplier,
      // Touch devices already have native inertia; doubling it feels laggy.
      syncTouch: false,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });
    lenis.current = instance;

    // In-page anchors: the browser's native smooth scroll fights Lenis, so
    // hand those jumps to Lenis instead of letting the default run.
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement | null)?.closest?.("a[href^='#']");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      instance.scrollTo(target as HTMLElement, { offset: -72, duration: 1.1 });
      // Keep the URL and focus behaviour of a real anchor jump.
      history.pushState(null, "", href);
      (target as HTMLElement).setAttribute("tabindex", "-1");
      (target as HTMLElement).focus({ preventScroll: true });
    };

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      instance.destroy();
      lenis.current = null;
    };
  }, [reduced]);

  useAnimationFrame((time) => {
    lenis.current?.raf(time);
  });

  return null;
}
