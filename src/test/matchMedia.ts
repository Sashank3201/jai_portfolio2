import { vi } from "vitest";

/**
 * Replaces window.matchMedia with a controllable stub and returns the set of
 * registered change listeners, so tests can assert cleanup.
 * Call vi.restoreAllMocks() in afterEach.
 */
export function mockMatchMedia(matches: boolean) {
  const listeners = new Set<(e: MediaQueryListEvent) => void>();

  window.matchMedia = vi.fn().mockImplementation((media: string) => ({
    matches,
    media,
    onchange: null,
    addEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => listeners.delete(cb),
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;

  return listeners;
}
