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
