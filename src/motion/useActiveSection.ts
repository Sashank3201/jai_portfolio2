import { useEffect, useState } from "react";

/**
 * Which section currently owns the viewport.
 *
 * Uses one IntersectionObserver over all sections rather than a scroll handler,
 * and resolves ties by picking the entry closest to a line a third of the way
 * down the viewport — the point the eye actually reads from. A plain
 * "first intersecting wins" rule flickers between two sections at every
 * boundary.
 */
export function useActiveSection(ids: string[], fallback = ids[0]): string {
  const [active, setActive] = useState(fallback);
  const key = ids.join("|");

  useEffect(() => {
    const list = key.split("|");
    const elements = list
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const visible = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        if (visible.size === 0) return;

        const line = window.innerHeight / 3;
        let best = fallback;
        let bestDistance = Number.POSITIVE_INFINITY;

        for (const id of visible) {
          const el = document.getElementById(id);
          if (!el) continue;
          const distance = Math.abs(el.getBoundingClientRect().top - line);
          if (distance < bestDistance) {
            bestDistance = distance;
            best = id;
          }
        }

        setActive(best);
      },
      { threshold: [0, 0.15, 0.5, 0.85, 1] }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [key, fallback]);

  return active;
}
