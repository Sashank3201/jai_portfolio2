import "@testing-library/jest-dom/vitest";

// jsdom ships no matchMedia. Default to "no preference"; individual tests
// override this to exercise the reduced-motion path.
if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

// jsdom implements neither observer. Motion needs IntersectionObserver for
// whileInView / useInView and ResizeObserver for layout measurement. These
// stubs never fire, so components render in their initial state — which is
// exactly what the tests assert against.
class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

window.IntersectionObserver ??= NoopObserver as unknown as typeof IntersectionObserver;
window.ResizeObserver ??= NoopObserver as unknown as typeof ResizeObserver;
