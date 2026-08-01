# Telemetry Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Jai Karthik portfolio as a living, motion-led single-page site on Vite + React + TypeScript + Tailwind v4 + Motion, in the Telemetry visual world.

**Architecture:** A Vite SPA whose motion is centralised in three files — `motion/tokens.ts` (every duration, spring and easing), `motion/useReducedMotion.ts` (one hook driving every degradation), and `motion/variants.ts` (shared reveal choreography). Content lives in a typed `content/work.ts` array, never in markup. Presentational telemetry primitives (`Counter`, `SectorBar`, `Readout`, `Delta`) know nothing about page layout; `sections/*` compose them and own layout.

**Tech Stack:** Vite 7, React 19, TypeScript 5.9, Tailwind CSS v4 (`@tailwindcss/vite`, CSS-first `@theme`), Motion 12 (`motion/react`), Vitest 3 + React Testing Library 16 + jsdom.

**Source spec:** `docs/superpowers/specs/2026-08-01-living-portfolio-design.md`

**Scope:** This plan covers spec sections 4, 5.1, 6 (all but item 5's morph and item 6), 8 and 9. Case-study routes and the `layoutId` morph (spec D4, D5, §5.2, §7 detail pages) are deliberately **out of scope** and land in Plan 2, after this ships. Work cards in this plan render as non-navigating cards.

## Global Constraints

Every task's requirements implicitly include this section. Values are copied verbatim from the spec.

- **Palette, exact hex, no substitutions:** `--carbon #0B0D10`, `--raised #14181D`, `--float #1C2128`, `--ink #F2F4F7`, `--ink-dim #7C8695`, `--ink-faint #4A5361`, `--hot #FF3B30`, `--sector-grn #00E0A4`, `--sector-ylw #FFD60A`.
- **No default Tailwind palette values anywhere.** No `blue-*`, `indigo-*`, `slate-*`, `gray-*`, etc.
- `--hot` is reserved for display type, accents and UI chrome — **never body copy**.
- **Depth is three planes** — `carbon → raised → float` — each separated by surface colour **and** a `1px rgba(242,244,247,.08)` hairline **and** shadow. Shadows are layered and colour-tinted at low opacity. **Flat single-value shadows are banned.**
- **Type:** Display = Archivo variable at `wdth 125`, weight 800, tracking `-0.03em` at large sizes. Body/UI = Instrument Sans, weights 400 and 600, line-height `1.7`. Data/eyebrows = JetBrains Mono, weights 400 and 500, tabular figures mandatory, tracking `0.18em`–`0.34em` on eyebrows. **Five faces total, no more.**
- **Motion animates `transform` and `opacity` only.** No `transition-all`. No layout-triggering properties.
- `will-change` is applied at interaction start and removed on completion.
- **No raw scroll listeners.** Motion's rAF-batched `useScroll` throughout.
- **Motion tokens:** entrance easing `cubic-bezier(0.16, 1, 0.3, 1)`, exit easing `cubic-bezier(0.7, 0, 0.84, 0)`, interactive spring `{ stiffness: 260, damping: 30 }`, durations 180ms micro / 420ms standard / 720ms sectional / 1100ms set-piece, stagger base 60ms.
- **Reduced motion is a first-class path.** Under `prefers-reduced-motion: reduce`: all motion degrades to 150ms opacity fades, Ignition is skipped entirely, parallax is off, counters snap to final value, cursor reticle disabled.
- **Accessibility floor, non-negotiable:** `:focus-visible` treatment mirroring every hover state; keyboard dismissal of Ignition (Enter / Space / Escape); `aria-hidden` on all decorative layers; `lang`, `<title>`, meta description present.
- **Work content is placeholder.** Titles, categories and summaries are invented, neutral, and carry no automotive claim. Never present them as real projects.
- `uploads/car-*.jpg` may be ambient background only. **Never referenced by `work.ts`, never a work cover.**
- **Dev server must run on port 3000** so `node screenshot.mjs http://localhost:3000` keeps working.

---

### Task 1: Repo safety, scaffold, and dev server on port 3000

The project is not currently a git repository, so none of this plan's commit steps can run and there is no way back from the rebuild. This task fixes that first.

**Files:**
- Create: `.gitignore`
- Create: `legacy/index.html` (moved from `index.html`)
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx`
- Delete: `paste.html`, `Jai Karthik Portfolio.dc.html` (superseded; recoverable from the first commit)

**Interfaces:**
- Consumes: nothing.
- Produces: a running dev server at `http://localhost:3000`; `src/App.tsx` exporting `default function App(): JSX.Element`.

- [ ] **Step 1: Initialise git and commit the current state**

This preserves the pre-rebuild site as commit #1. **Confirm with the user before running** — it is the one step in this plan that changes repository state irreversibly.

```bash
cd "C:/Users/sasha/Downloads/Projects/jai_port4"
git init
printf 'node_modules/\ndist/\ntemporary screenshots/\n.vite/\n' > .gitignore
git add -A
git commit -m "chore: snapshot pre-rebuild static site"
```

Expected: a commit containing `index.html`, `serve.mjs`, `screenshot.mjs`, `uploads/`, `tools/`, `docs/`.

- [ ] **Step 2: Preserve the incumbent and remove superseded files**

```bash
mkdir -p legacy
git mv index.html legacy/index.html
git rm -f paste.html "Jai Karthik Portfolio.dc.html"
```

- [ ] **Step 3: Install dependencies**

```bash
npm install react react-dom motion
npm install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom tailwindcss @tailwindcss/vite vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

- [ ] **Step 4: Write `vite.config.ts`**

Port 3000 is a hard requirement — `strictPort` makes a silent fallback to 3001 fail loudly instead.

```ts
/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 3000, strictPort: true },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
  },
});
```

- [ ] **Step 5: Write `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noEmit": true,
    "skipLibCheck": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src", "vite.config.ts"]
}
```

- [ ] **Step 6: Write the entry `index.html`**

Fonts are the five faces from Global Constraints and no more. `lang`, `<title>` and the meta description are carried forward from `legacy/index.html:2-7` verbatim.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Jai Karthik — Frontend Designer × AI</title>
<meta name="description" content="Frontend designer and engineer building high-performance interfaces where design precision meets applied intelligence.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,800&family=Instrument+Sans:wght@400;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
</head>
<body>
<div id="root"></div>
<script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

- [ ] **Step 7: Write `src/main.tsx` and a placeholder `src/App.tsx`**

```tsx
// src/main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles/theme.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```tsx
// src/App.tsx
export default function App() {
  return <div className="min-h-screen bg-carbon text-ink">Telemetry</div>;
}
```

- [ ] **Step 8: Add npm scripts to `package.json`**

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview --port 3000 --strictPort",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 9: Verify the dev server binds port 3000**

Run: `npm run dev`
Expected: `Local: http://localhost:3000/`. If it prints 3001 or errors with "Port 3000 is already in use", stop and free the port — do not proceed on another port.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: scaffold Vite + React + TS on port 3000, preserve legacy site"
```

---

### Task 2: Telemetry theme tokens

**Files:**
- Create: `src/styles/theme.css`

**Interfaces:**
- Produces: Tailwind utility classes `bg-carbon`, `bg-raised`, `bg-float`, `text-ink`, `text-ink-dim`, `text-ink-faint`, `text-hot`, `text-sector-grn`, `text-sector-ylw`, `font-display`, `font-body`, `font-data`; CSS custom properties `--ease-entrance`, `--ease-exit`; utility classes `hairline`, `shadow-panel`, `shadow-signal`, `grain`, `grid-rule`.

- [ ] **Step 1: Write `src/styles/theme.css`**

```css
@import "tailwindcss";

@theme {
  --color-carbon: #0B0D10;
  --color-raised: #14181D;
  --color-float: #1C2128;
  --color-ink: #F2F4F7;
  --color-ink-dim: #7C8695;
  --color-ink-faint: #4A5361;
  --color-hot: #FF3B30;
  --color-sector-grn: #00E0A4;
  --color-sector-ylw: #FFD60A;

  --font-display: "Archivo", system-ui, sans-serif;
  --font-body: "Instrument Sans", system-ui, sans-serif;
  --font-data: "JetBrains Mono", ui-monospace, monospace;

  --ease-entrance: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-exit: cubic-bezier(0.7, 0, 0.84, 0);
}

@layer base {
  html { scroll-behavior: smooth; }

  body {
    background: var(--color-carbon);
    color: var(--color-ink);
    font-family: var(--font-body);
    line-height: 1.7;
    -webkit-font-smoothing: antialiased;
  }

  /* Display face is the Archivo variable font held at expanded width. */
  .font-display { font-variation-settings: "wdth" 125, "wght" 800; }

  /* Tabular figures are mandatory on all data type — this is what stops the
     width jittering while counters spool. */
  .font-data { font-variant-numeric: tabular-nums; }

  ::selection { background: var(--color-hot); color: var(--color-ink); }

  :focus-visible {
    outline: 2px solid var(--color-hot);
    outline-offset: 3px;
  }

  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
  }
}

@layer utilities {
  /* Plane separator. Pairs with a bg-* plane colour and a shadow-* utility;
     all three together are what make the depth system read. */
  .hairline { border: 1px solid rgba(242, 244, 247, 0.08); }

  /* Layered, colour-tinted. Never collapse these to a single flat value. */
  .shadow-panel {
    box-shadow:
      0 1px 1px rgba(0, 0, 0, 0.5),
      0 8px 24px -8px rgba(0, 0, 0, 0.7),
      0 24px 64px -24px rgba(11, 24, 46, 0.55);
  }

  .shadow-signal {
    box-shadow:
      0 1px 1px rgba(0, 0, 0, 0.5),
      0 8px 24px -8px rgba(255, 59, 48, 0.28),
      0 0 48px -12px rgba(255, 59, 48, 0.35);
  }

  .grain {
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='140' height='140' filter='url(%23n)' opacity='0.05'/></svg>");
  }

  /* 46px hairline grid, carried over from the incumbent as a continuity thread. */
  .grid-rule {
    background-image:
      linear-gradient(rgba(242, 244, 247, 0.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(242, 244, 247, 0.05) 1px, transparent 1px);
    background-size: 46px 46px;
  }
}
```

- [ ] **Step 2: Verify tokens compile and apply**

Replace the `src/App.tsx` body temporarily:

```tsx
export default function App() {
  return (
    <div className="min-h-screen bg-carbon text-ink p-12">
      <p className="font-display text-6xl tracking-[-0.03em]">ARCHIVO EXPANDED</p>
      <p className="font-body text-ink-dim">Instrument Sans body copy.</p>
      <p className="font-data text-hot tracking-[0.24em]">00.000 / 11.111</p>
      <div className="bg-raised hairline shadow-panel mt-8 p-8">raised</div>
    </div>
  );
}
```

Run: `npm run dev`, then `node screenshot.mjs http://localhost:3000 tokens`
Expected: dark `#0B0D10` background, wide heavy display type, red monospace numerals of equal width, a visibly raised panel with a soft hairline.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: Telemetry theme tokens"
```

---

### Task 3: Test harness and motion tokens

**Files:**
- Create: `src/test/setup.ts`, `src/motion/tokens.ts`, `src/motion/tokens.test.ts`

**Interfaces:**
- Produces: `duration: { micro; standard; sectional; setPiece }` (seconds), `ease: { entrance; exit }` (cubic-bezier arrays), `spring: { stiffness; damping }`, `stagger: number`, `reducedDuration: number`.

- [ ] **Step 1: Write the test setup file**

```ts
// src/test/setup.ts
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
```

- [ ] **Step 2: Write the failing test**

```ts
// src/motion/tokens.test.ts
import { describe, expect, it } from "vitest";
import { duration, ease, reducedDuration, spring, stagger } from "./tokens";

describe("motion tokens", () => {
  it("matches the durations the spec fixes", () => {
    expect(duration).toEqual({
      micro: 0.18,
      standard: 0.42,
      sectional: 0.72,
      setPiece: 1.1,
    });
  });

  it("uses the spec's entrance and exit curves", () => {
    expect(ease.entrance).toEqual([0.16, 1, 0.3, 1]);
    expect(ease.exit).toEqual([0.7, 0, 0.84, 0]);
  });

  it("uses the spec's interactive spring and stagger base", () => {
    expect(spring).toEqual({ stiffness: 260, damping: 30 });
    expect(stagger).toBe(0.06);
  });

  it("degrades to a 150ms reduced-motion duration", () => {
    expect(reducedDuration).toBe(0.15);
  });
});
```

- [ ] **Step 3: Run it to make sure it fails**

Run: `npm test -- tokens`
Expected: FAIL — `Failed to resolve import "./tokens"`.

- [ ] **Step 4: Write `src/motion/tokens.ts`**

```ts
/**
 * Single source of truth for every duration, curve and spring on the site.
 * No component defines its own timing — changing the site's motion feel
 * is a change to this file alone.
 * Durations are in seconds (Motion's unit); the spec states them in ms.
 */
export const duration = {
  micro: 0.18,
  standard: 0.42,
  sectional: 0.72,
  setPiece: 1.1,
} as const;

export const ease = {
  entrance: [0.16, 1, 0.3, 1],
  exit: [0.7, 0, 0.84, 0],
} as const;

export const spring = { stiffness: 260, damping: 30 } as const;

export const stagger = 0.06;

/** Every animation collapses to this under prefers-reduced-motion. */
export const reducedDuration = 0.15;
```

- [ ] **Step 5: Run it to make sure it passes**

Run: `npm test -- tokens`
Expected: PASS, 4 tests.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "test: motion tokens with vitest harness"
```

---

### Task 4: `useReducedMotion` hook

**Files:**
- Create: `src/motion/useReducedMotion.ts`, `src/motion/useReducedMotion.test.tsx`

**Interfaces:**
- Produces: `useReducedMotion(): boolean` — the single hook every animated component consumes.

- [ ] **Step 1: Write the failing test**

```tsx
// src/motion/useReducedMotion.test.tsx
import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useReducedMotion } from "./useReducedMotion";

function mockMatchMedia(matches: boolean) {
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

afterEach(() => vi.restoreAllMocks());

describe("useReducedMotion", () => {
  it("reports false when the user expresses no preference", () => {
    mockMatchMedia(false);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(false);
  });

  it("reports true when reduce is preferred", () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(true);
  });

  it("queries prefers-reduced-motion: reduce specifically", () => {
    mockMatchMedia(false);
    renderHook(() => useReducedMotion());
    expect(window.matchMedia).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
  });

  it("unsubscribes on unmount so it leaks no listeners", () => {
    const listeners = mockMatchMedia(false);
    const { unmount } = renderHook(() => useReducedMotion());
    expect(listeners.size).toBe(1);
    unmount();
    expect(listeners.size).toBe(0);
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npm test -- useReducedMotion`
Expected: FAIL — `Failed to resolve import "./useReducedMotion"`.

- [ ] **Step 3: Write `src/motion/useReducedMotion.ts`**

```ts
import { useEffect, useState } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

/**
 * The one hook that drives every motion degradation on the site.
 * Reduced motion is a first-class path, not a fallback — components read
 * this and choose a different animation, they do not skip animating.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia(QUERY).matches
      : false
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia(QUERY);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mql.addEventListener("change", onChange);
    setReduced(mql.matches);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return reduced;
}
```

- [ ] **Step 4: Run it to make sure it passes**

Run: `npm test -- useReducedMotion`
Expected: PASS, 4 tests.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: useReducedMotion hook"
```

---

### Task 5: `Reveal` component and shared variants

**Files:**
- Create: `src/motion/variants.ts`, `src/motion/Reveal.tsx`, `src/motion/Reveal.test.tsx`

**Interfaces:**
- Consumes: `duration`, `ease`, `reducedDuration`, `stagger` (Task 3); `useReducedMotion` (Task 4).
- Produces: `<Reveal delay?: number, y?: number, className?: string, children: ReactNode />`; `staggerParent(childDelay?: number): Variants` and `revealChild: Variants`.

- [ ] **Step 1: Write the failing test**

```tsx
// src/motion/Reveal.test.tsx
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Reveal } from "./Reveal";

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((media: string) => ({
    matches, media, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => vi.restoreAllMocks());

describe("Reveal", () => {
  it("renders its children", () => {
    mockMatchMedia(false);
    render(<Reveal>revealed content</Reveal>);
    expect(screen.getByText("revealed content")).toBeInTheDocument();
  });

  it("passes className through so sections keep layout control", () => {
    mockMatchMedia(false);
    render(<Reveal className="mt-8">x</Reveal>);
    expect(screen.getByText("x")).toHaveClass("mt-8");
  });

  it("renders children under reduced motion too", () => {
    mockMatchMedia(true);
    render(<Reveal>still here</Reveal>);
    expect(screen.getByText("still here")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npm test -- Reveal`
Expected: FAIL — `Failed to resolve import "./Reveal"`.

- [ ] **Step 3: Write `src/motion/variants.ts`**

```ts
import type { Variants } from "motion/react";
import { duration, ease, stagger } from "./tokens";

/** Parent that staggers its children on the spec's 60ms base. */
export function staggerParent(childDelay = 0): Variants {
  return {
    hidden: {},
    shown: {
      transition: { staggerChildren: stagger, delayChildren: childDelay },
    },
  };
}

/** Child of a staggerParent. Transform + opacity only. */
export const revealChild: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.sectional, ease: ease.entrance },
  },
};
```

- [ ] **Step 4: Write `src/motion/Reveal.tsx`**

```tsx
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { duration, ease, reducedDuration } from "./tokens";
import { useReducedMotion } from "./useReducedMotion";

type Props = {
  children: ReactNode;
  /** Seconds. Sections use multiples of the 60ms stagger base. */
  delay?: number;
  y?: number;
  className?: string;
};

/**
 * Scroll-triggered entrance. Under reduced motion it becomes a 150ms
 * opacity fade with no translation and no delay.
 */
export function Reveal({ children, delay = 0, y = 24, className }: Props) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={
        reduced
          ? { duration: reducedDuration }
          : { duration: duration.sectional, ease: ease.entrance, delay }
      }
    >
      {children}
    </motion.div>
  );
}
```

- [ ] **Step 5: Run it to make sure it passes**

Run: `npm test -- Reveal`
Expected: PASS, 3 tests.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: Reveal component and shared stagger variants"
```

---

### Task 6: `Counter` telemetry primitive

**Files:**
- Create: `src/components/telemetry/Counter.tsx`, `src/components/telemetry/Counter.test.tsx`

**Interfaces:**
- Consumes: `duration`, `ease` (Task 3); `useReducedMotion` (Task 4).
- Produces: `<Counter to: number, decimals?: number, className?: string />`.

- [ ] **Step 1: Write the failing test**

```tsx
// src/components/telemetry/Counter.test.tsx
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Counter } from "./Counter";

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((media: string) => ({
    matches, media, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => vi.restoreAllMocks());

describe("Counter", () => {
  it("snaps straight to the target under reduced motion", () => {
    mockMatchMedia(true);
    render(<Counter to={24} />);
    expect(screen.getByText("24")).toBeInTheDocument();
  });

  it("honours the decimals prop", () => {
    mockMatchMedia(true);
    render(<Counter to={24.118} decimals={3} />);
    expect(screen.getByText("24.118")).toBeInTheDocument();
  });

  it("renders tabular figures so width never jitters while spooling", () => {
    mockMatchMedia(true);
    render(<Counter to={7} />);
    expect(screen.getByText("7")).toHaveClass("font-data");
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npm test -- Counter`
Expected: FAIL — `Failed to resolve import "./Counter"`.

- [ ] **Step 3: Write `src/components/telemetry/Counter.tsx`**

```tsx
import { animate, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { duration, ease } from "../../motion/tokens";
import { useReducedMotion } from "../../motion/useReducedMotion";

type Props = {
  to: number;
  decimals?: number;
  className?: string;
};

/**
 * Spools from 0 to `to` when scrolled into view. Presentational only —
 * knows nothing about page layout, usable in any section.
 * `font-data` carries font-variant-numeric: tabular-nums (theme.css),
 * which is what stops the width jittering as digits change.
 */
export function Counter({ to, decimals = 0, className = "" }: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [value, setValue] = useState(reduced ? to : 0);

  useEffect(() => {
    if (reduced) {
      setValue(to);
      return;
    }
    if (!inView) return;
    const controls = animate(0, to, {
      duration: duration.setPiece,
      ease: ease.entrance,
      onUpdate: setValue,
    });
    return () => controls.stop();
  }, [inView, to, reduced]);

  return (
    <span ref={ref} className={`font-data ${className}`}>
      {value.toFixed(decimals)}
    </span>
  );
}
```

- [ ] **Step 4: Run it to make sure it passes**

Run: `npm test -- Counter`
Expected: PASS, 3 tests.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: Counter telemetry primitive"
```

---

### Task 7: `SectorBar`, `Readout` and `Delta` primitives

**Files:**
- Create: `src/components/telemetry/SectorBar.tsx`, `src/components/telemetry/Readout.tsx`, `src/components/telemetry/Delta.tsx`, `src/components/telemetry/primitives.test.tsx`

**Interfaces:**
- Consumes: `duration`, `ease`, `reducedDuration` (Task 3); `useReducedMotion` (Task 4).
- Produces:
  - `<SectorBar progress: number /* 0–1 */, state?: "idle" | "active" | "clear", className?: string />`
  - `<Readout label: string, children: ReactNode, className?: string />`
  - `<Delta value: number, decimals?: number, className?: string />` — renders `▲ +0.042` in `sector-grn` when positive, `▼ -0.042` in `hot` when negative, `— 0.000` in `ink-dim` at zero.

- [ ] **Step 1: Write the failing test**

```tsx
// src/components/telemetry/primitives.test.tsx
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Delta } from "./Delta";
import { Readout } from "./Readout";
import { SectorBar } from "./SectorBar";

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((media: string) => ({
    matches, media, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => vi.restoreAllMocks());

describe("SectorBar", () => {
  it("exposes progress to assistive tech", () => {
    mockMatchMedia(false);
    render(<SectorBar progress={0.72} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "72");
  });

  it("clamps out-of-range progress", () => {
    mockMatchMedia(false);
    render(<SectorBar progress={1.8} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });
});

describe("Readout", () => {
  it("renders its label and value", () => {
    render(<Readout label="Sector 1">24.118</Readout>);
    expect(screen.getByText("Sector 1")).toBeInTheDocument();
    expect(screen.getByText("24.118")).toBeInTheDocument();
  });
});

describe("Delta", () => {
  it("reads a gain as positive", () => {
    render(<Delta value={0.042} decimals={3} />);
    expect(screen.getByText("▲ +0.042")).toBeInTheDocument();
  });

  it("reads a loss as negative", () => {
    render(<Delta value={-0.042} decimals={3} />);
    expect(screen.getByText("▼ -0.042")).toBeInTheDocument();
  });

  it("reads zero as neutral", () => {
    render(<Delta value={0} decimals={3} />);
    expect(screen.getByText("— 0.000")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npm test -- primitives`
Expected: FAIL — unresolved imports for `./Delta`, `./Readout`, `./SectorBar`.

- [ ] **Step 3: Write `src/components/telemetry/SectorBar.tsx`**

```tsx
import { motion } from "motion/react";
import { duration, ease, reducedDuration } from "../../motion/tokens";
import { useReducedMotion } from "../../motion/useReducedMotion";

type Props = {
  /** 0–1. Values outside the range are clamped. */
  progress: number;
  state?: "idle" | "active" | "clear";
  className?: string;
};

const FILL: Record<NonNullable<Props["state"]>, string> = {
  idle: "bg-ink-faint",
  active: "bg-sector-ylw",
  clear: "bg-sector-grn",
};

export function SectorBar({ progress, state = "idle", className = "" }: Props) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      className={`h-[3px] w-full overflow-hidden bg-float ${className}`}
    >
      {/* scaleX rather than width — transform only, never layout. */}
      <motion.div
        className={`h-full w-full origin-left ${FILL[state]}`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: clamped }}
        transition={
          reduced
            ? { duration: reducedDuration }
            : { duration: duration.standard, ease: ease.entrance }
        }
      />
    </div>
  );
}
```

- [ ] **Step 4: Write `src/components/telemetry/Readout.tsx`**

```tsx
import type { ReactNode } from "react";

type Props = { label: string; children: ReactNode; className?: string };

/** Label-over-value instrument block. Layout-agnostic. */
export function Readout({ label, children, className = "" }: Props) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <span className="font-data text-[10px] uppercase tracking-[0.24em] text-ink-dim">
        {label}
      </span>
      <span className="font-data text-lg text-ink">{children}</span>
    </div>
  );
}
```

- [ ] **Step 5: Write `src/components/telemetry/Delta.tsx`**

```tsx
type Props = { value: number; decimals?: number; className?: string };

/**
 * Signed delta readout. Colour is redundant with the glyph and the sign, so
 * the meaning survives for colour-blind users and in greyscale.
 */
export function Delta({ value, decimals = 3, className = "" }: Props) {
  const magnitude = Math.abs(value).toFixed(decimals);

  const { glyph, tone, sign } =
    value > 0
      ? { glyph: "▲", tone: "text-sector-grn", sign: "+" }
      : value < 0
        ? { glyph: "▼", tone: "text-hot", sign: "-" }
        : { glyph: "—", tone: "text-ink-dim", sign: "" };

  return (
    <span className={`font-data ${tone} ${className}`}>
      {glyph} {sign}{magnitude}
    </span>
  );
}
```

- [ ] **Step 6: Run it to make sure it passes**

Run: `npm test -- primitives`
Expected: PASS, 6 tests.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: SectorBar, Readout and Delta primitives"
```

---

### Task 8: Work content schema

**Files:**
- Create: `src/content/work.ts`, `src/content/work.test.ts`

**Interfaces:**
- Produces: types `Media`, `WorkSection`, `WorkItem`; `work: WorkItem[]` (4 entries); `getWork(slug: string): WorkItem | undefined`.

Titles below are invented, neutral placeholders. They carry no automotive claim and must never be presented as real projects.

- [ ] **Step 1: Write the failing test**

```ts
// src/content/work.test.ts
import { describe, expect, it } from "vitest";
import { getWork, work } from "./work";

describe("work content", () => {
  it("ships four placeholder entries", () => {
    expect(work).toHaveLength(4);
  });

  it("gives every entry a unique slug", () => {
    expect(new Set(work.map((w) => w.slug)).size).toBe(work.length);
  });

  it("gives every cover non-empty alt text", () => {
    for (const item of work) expect(item.cover.alt.length).toBeGreaterThan(0);
  });

  it("never uses a car image as a cover", () => {
    for (const item of work) expect(item.cover.src).not.toMatch(/car-/);
  });

  it("finds an entry by slug", () => {
    expect(getWork(work[0].slug)?.title).toBe(work[0].title);
  });

  it("returns undefined for an unknown slug", () => {
    expect(getWork("no-such-project")).toBeUndefined();
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npm test -- work`
Expected: FAIL — `Failed to resolve import "./work"`.

- [ ] **Step 3: Write `src/content/work.ts`**

```ts
export type Media = { src: string; alt: string; w: number; h: number };

export type WorkSection = { heading: string; body: string; media?: Media };

export type WorkItem = {
  /** URL segment. Consumed by Plan 2's /work/:slug route. */
  slug: string;
  /** Display index, e.g. "01". */
  index: string;
  title: string;
  year: string;
  category: string;
  summary: string;
  cover: Media;
  sections: WorkSection[];
};

const cover = (alt: string): Media => ({
  src: "https://placehold.co/1600x900",
  alt,
  w: 1600,
  h: 900,
});

/**
 * PLACEHOLDER CONTENT. Titles, categories and summaries are invented and
 * carry no claim about real work. Replace wholesale when real case studies
 * exist — no markup changes required.
 */
export const work: WorkItem[] = [
  {
    slug: "signal-desk",
    index: "01",
    title: "Signal Desk",
    year: "2025",
    category: "Interface System",
    summary: "A dense monitoring surface that stays readable at a glance under load.",
    cover: cover("Placeholder cover for Signal Desk"),
    sections: [
      { heading: "Brief", body: "Placeholder case-study copy." },
      { heading: "Approach", body: "Placeholder case-study copy." },
    ],
  },
  {
    slug: "vector-console",
    index: "02",
    title: "Vector Console",
    year: "2025",
    category: "Product UI",
    summary: "Configuration tooling rebuilt around defaults that hold up.",
    cover: cover("Placeholder cover for Vector Console"),
    sections: [
      { heading: "Brief", body: "Placeholder case-study copy." },
      { heading: "Approach", body: "Placeholder case-study copy." },
    ],
  },
  {
    slug: "relay",
    index: "03",
    title: "Relay",
    year: "2024",
    category: "Applied AI",
    summary: "An assistive flow that shows its reasoning without stealing focus.",
    cover: cover("Placeholder cover for Relay"),
    sections: [
      { heading: "Brief", body: "Placeholder case-study copy." },
      { heading: "Approach", body: "Placeholder case-study copy." },
    ],
  },
  {
    slug: "grid-atlas",
    index: "04",
    title: "Grid Atlas",
    year: "2024",
    category: "Design System",
    summary: "Tokens, primitives and docs that survived three product teams.",
    cover: cover("Placeholder cover for Grid Atlas"),
    sections: [
      { heading: "Brief", body: "Placeholder case-study copy." },
      { heading: "Approach", body: "Placeholder case-study copy." },
    ],
  },
];

export function getWork(slug: string): WorkItem | undefined {
  return work.find((item) => item.slug === slug);
}
```

- [ ] **Step 4: Run it to make sure it passes**

Run: `npm test -- work`
Expected: PASS, 6 tests.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: typed work content schema with placeholder entries"
```

---

### Task 9: App shell — `Nav` and `ProgressRail`

**Files:**
- Create: `src/components/layout/Nav.tsx`, `src/components/layout/ProgressRail.tsx`, `src/components/layout/ProgressRail.test.tsx`
- Modify: `src/App.tsx` (replace the Task 2 token-preview body)

**Interfaces:**
- Consumes: `useScroll` from `motion/react`.
- Produces: `<Nav />`, `<ProgressRail />`; `sectionIds` exported from `ProgressRail.tsx`.

- [ ] **Step 1: Write the failing test**

```tsx
// src/components/layout/ProgressRail.test.tsx
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProgressRail, sectionIds } from "./ProgressRail";

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((media: string) => ({
    matches, media, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => vi.restoreAllMocks());

describe("ProgressRail", () => {
  it("tracks the four sections after the hero", () => {
    expect(sectionIds).toEqual(["about", "capabilities", "work", "contact"]);
  });

  it("is decorative and hidden from assistive tech", () => {
    mockMatchMedia(false);
    const { container } = render(<ProgressRail />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });

  it("renders one segment per tracked section", () => {
    mockMatchMedia(false);
    render(<ProgressRail />);
    expect(screen.getAllByTestId("rail-segment")).toHaveLength(sectionIds.length);
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npm test -- ProgressRail`
Expected: FAIL — `Failed to resolve import "./ProgressRail"`.

- [ ] **Step 3: Write `src/components/layout/ProgressRail.tsx`**

```tsx
import { motion, useScroll, useTransform } from "motion/react";

export const sectionIds = ["about", "capabilities", "work", "contact"] as const;

/**
 * Sector-timing rail. Decorative — the scroll position it reports is already
 * available to assistive tech through the document itself, so it is
 * aria-hidden rather than duplicated as a progressbar.
 * Uses Motion's rAF-batched useScroll; no raw scroll listener.
 */
export function ProgressRail() {
  const { scrollYProgress } = useScroll();
  const count = sectionIds.length;

  return (
    <div aria-hidden="true" className="flex h-[2px] w-full gap-[2px] bg-float">
      {sectionIds.map((id, i) => (
        <Segment key={id} progress={scrollYProgress} index={i} count={count} />
      ))}
    </div>
  );
}

function Segment({
  progress,
  index,
  count,
}: {
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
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
```

- [ ] **Step 4: Write `src/components/layout/Nav.tsx`**

Nav copy is ported from `legacy/index.html:71-88`. Keep the label strings exactly; only the styling changes.

```tsx
const links = [
  { href: "#about", label: "About" },
  { href: "#capabilities", label: "Expertise" },
  { href: "#work", label: "Work" },
];

export function Nav() {
  return (
    <div className="border-b border-[rgba(242,244,247,0.08)] bg-[rgba(11,13,16,0.82)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-5 px-5 py-3 sm:px-8 lg:px-16">
        <a href="#top" className="flex items-center gap-3">
          <span className="font-display inline-flex h-9 w-9 items-center justify-center bg-ink text-base text-carbon">
            JK
          </span>
          <span className="leading-tight">
            <span className="block text-[13px] font-semibold uppercase tracking-[0.13em] text-ink">
              Jai Karthik
            </span>
            <span className="font-data block text-[10px] uppercase tracking-[0.22em] text-ink-dim">
              Frontend × AI
            </span>
          </span>
        </a>
        <nav className="font-data flex flex-wrap items-center justify-end gap-4 text-xs uppercase tracking-[0.16em] sm:gap-6">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="hidden text-ink-dim transition-colors duration-200 hover:text-hot focus-visible:text-hot sm:inline"
            >
              {l.label}
            </a>
          ))}
          <a
            href="#contact"
            className="shadow-signal inline-flex items-center gap-2 bg-hot px-4 py-2 tracking-[0.14em] text-ink transition-transform duration-150 hover:-translate-y-px active:translate-y-px"
          >
            Hire me <span aria-hidden="true">▸</span>
          </a>
        </nav>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Wire the shell into `src/App.tsx`**

```tsx
import { Nav } from "./components/layout/Nav";
import { ProgressRail } from "./components/layout/ProgressRail";

export default function App() {
  return (
    <div id="top" className="relative w-full overflow-x-hidden bg-carbon text-ink">
      <div className="sticky top-0 z-50">
        <ProgressRail />
        <Nav />
      </div>
      <main>{/* sections land in Tasks 10–14 */}</main>
    </div>
  );
}
```

- [ ] **Step 6: Run it to make sure it passes**

Run: `npm test -- ProgressRail`
Expected: PASS, 3 tests.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: app shell with Nav and sector-timing ProgressRail"
```

---

### Task 10: Hero section

**Files:**
- Create: `src/sections/Hero.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `Reveal` (Task 5), `Counter` (Task 6), `Readout` (Task 7).
- Produces: `<Hero />`.

**Copy source:** every string below is carried verbatim from `legacy/index.html:107-131`. Do not rewrite the copy — this is a visual-world change, not a copy change.

- [ ] **Step 1: Write `src/sections/Hero.tsx`**

```tsx
import { Counter } from "../components/telemetry/Counter";
import { Readout } from "../components/telemetry/Readout";
import { Reveal } from "../motion/Reveal";

const tags = [
  { n: "01", label: "Interface Design" },
  { n: "02", label: "Frontend Engineering" },
  { n: "03", label: "Applied AI" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="grid-rule pointer-events-none absolute inset-0 z-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(120% 90% at 70% 20%, rgba(255,59,48,0.10) 0%, transparent 55%), radial-gradient(90% 70% at 20% 80%, rgba(0,224,164,0.06) 0%, transparent 60%)",
        }}
      />
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 z-[1] opacity-60" />

      <div className="relative z-[2] mx-auto flex min-h-[calc(100vh-66px)] max-w-[1280px] flex-col justify-center px-5 py-24 sm:px-8 lg:px-16">
        <div className="max-w-[840px]">
          <Reveal className="mb-8 flex items-center gap-4">
            <span aria-hidden="true" className="h-[9px] w-[9px] rounded-full bg-hot" />
            <span className="font-data text-xs uppercase tracking-[0.34em] text-hot">
              Fig.01 — Portfolio / 2026
            </span>
          </Reveal>

          <Reveal delay={0.09}>
            <h1 className="font-display uppercase leading-[1.02] tracking-[-0.03em]">
              <span className="block text-[clamp(64px,9.4vw,148px)]">Jai</span>
              <span className="block text-[clamp(64px,9.4vw,148px)] text-hot">Karthik</span>
            </h1>
          </Reveal>

          <Reveal delay={0.18} className="mt-8">
            <p className="text-[clamp(15px,1.6vw,20px)] font-semibold uppercase tracking-[0.26em] text-ink-dim">
              Frontend Designer <span className="px-1 text-hot">×</span> AI
            </p>
          </Reveal>

          <Reveal delay={0.26} className="mt-6">
            <p className="max-w-[46ch] text-[clamp(15px,1.2vw,18px)] leading-[1.7] text-ink-dim">
              Crafting high‑performance interfaces where design precision meets applied
              intelligence — engineered like a race car, detailed like a blueprint.
            </p>
          </Reveal>

          <Reveal delay={0.34} className="mt-10 flex flex-wrap gap-2">
            {tags.map((t) => (
              <span
                key={t.n}
                className="font-data hairline bg-raised px-4 py-2 text-xs uppercase tracking-[0.14em] text-ink-dim"
              >
                <span className="text-hot">{t.n}</span>&nbsp;&nbsp;{t.label}
              </span>
            ))}
          </Reveal>

          <Reveal delay={0.42} className="mt-12 flex flex-wrap items-center gap-6">
            <a
              href="#work"
              className="shadow-panel inline-flex items-center gap-3 bg-ink px-8 py-4 text-[13px] font-semibold uppercase tracking-[0.16em] text-carbon transition-transform duration-150 hover:-translate-y-px active:translate-y-px"
            >
              View Work <span aria-hidden="true" className="font-data">▸</span>
            </a>
            <a
              href="#contact"
              className="font-data border-b border-ink-faint pb-1 text-xs uppercase tracking-[0.2em] text-ink-dim transition-colors duration-200 hover:border-ink hover:text-ink focus-visible:text-ink"
            >
              Get in touch
            </a>
          </Reveal>

          <Reveal delay={0.5} className="mt-16 flex flex-wrap gap-10">
            <Readout label="Sector 1"><Counter to={24.118} decimals={3} /></Readout>
            <Readout label="Shipped"><Counter to={38} /></Readout>
            <Readout label="Years"><Counter to={7} /></Readout>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Mount it in `src/App.tsx`**

Add `import { Hero } from "./sections/Hero";` and replace the `<main>` line from Task 9 Step 5 with:

```tsx
      <main>
        <Hero />
      </main>
```

- [ ] **Step 3: Verify the full suite still passes**

Run: `npm test`
Expected: PASS, 25 tests across 7 files.

- [ ] **Step 4: Screenshot the hero**

Run `npm run dev` in one shell, then: `node screenshot.mjs http://localhost:3000 hero`
Expected: `saved: …/screenshot-N-hero.png` and `no console errors`.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: Telemetry hero section"
```

---

### Task 11: About section

**Files:**
- Create: `src/sections/About.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `Reveal` (Task 5).
- Produces: `<About />`.

**Copy source:** `legacy/index.html:138-192`, verbatim. Portrait is `uploads/pasted-1784802537192-0.png`, alt `"Jai Karthik"`.

- [ ] **Step 1: Write `src/sections/About.tsx`**

```tsx
import { Reveal } from "../motion/Reveal";

const groups = [
  { key: "A — Design", items: ["UI / UX", "Design Systems", "Motion", "Prototyping"] },
  { key: "B — Frontend", items: ["React", "TypeScript", "Tailwind", "Animation", "Accessibility"] },
  { key: "C — Applied AI", items: ["LLM Integration", "Prompt Design", "Agentic UX", "AI Tooling"] },
];

export function About() {
  return (
    <section
      id="about"
      className="relative scroll-mt-[70px] border-t border-[rgba(242,244,247,0.08)] px-5 py-24 sm:px-8 lg:px-16"
    >
      <div className="mx-auto max-w-[1280px]">
        <Reveal className="mb-14">
          <p className="font-data mb-3 text-xs uppercase tracking-[0.28em] text-hot">
            01 / 04 — Profile
          </p>
          <h2 className="font-display text-[clamp(44px,6vw,88px)] uppercase leading-[0.9] tracking-[-0.03em]">
            About
          </h2>
        </Reveal>

        <div className="flex flex-wrap gap-10 lg:gap-16">
          <div className="flex min-w-[300px] flex-1 flex-wrap gap-8">
            <Reveal className="w-[200px] shrink-0">
              <div className="hairline shadow-panel relative aspect-[3/4] overflow-hidden bg-raised">
                <img
                  src="uploads/pasted-1784802537192-0.png"
                  alt="Jai Karthik"
                  className="h-full w-full object-cover object-[50%_40%]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-carbon/70 to-transparent"
                />
                <span className="font-data absolute left-0 top-0 bg-ink px-2 py-1 text-[9px] tracking-[0.16em] text-carbon">
                  JK
                </span>
                <span className="font-data absolute bottom-2 right-2 bg-carbon/70 px-2 py-1 text-[9px] tracking-[0.16em] text-ink">
                  FIG.02
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="min-w-[260px] flex-1">
              <p className="mb-5 text-[clamp(17px,1.5vw,21px)] font-semibold leading-[1.6] text-ink">
                I’m a frontend designer who builds what I design — where interface craft
                meets applied AI.
              </p>
              <p className="mb-4 text-[15px] leading-[1.7] text-ink-dim">
                I turn complex, data‑heavy systems into interfaces that feel fast, precise,
                and effortless. From design systems and motion to shipping production React,
                I obsess over the details most people never notice — and the speed everyone
                feels.
              </p>
              <p className="text-[15px] leading-[1.7] text-ink-dim">
                Lately that means weaving LLM‑powered features and agentic workflows into
                real product UX, without losing the human touch.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.2} className="min-w-[280px] flex-1">
            <p className="font-data mb-5 border-b border-[rgba(242,244,247,0.08)] pb-3 text-[11px] uppercase tracking-[0.24em] text-ink-dim">
              Capability Index
            </p>
            <div className="flex flex-col gap-6">
              {groups.map((g) => (
                <div key={g.key}>
                  <p className="font-data mb-3 text-[11px] uppercase tracking-[0.16em] text-hot">
                    {g.key}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {g.items.map((item) => (
                      <span
                        key={item}
                        className="font-data hairline bg-raised px-3 py-1.5 text-[11px] text-ink-dim"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Mount it in `src/App.tsx`** — add `import { About } from "./sections/About";` and render `<About />` after `<Hero />`.

- [ ] **Step 3: Verify**

Run: `npm test`
Expected: PASS, 25 tests.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: Telemetry about section"
```

---

### Task 12: Capabilities section

**Files:**
- Create: `src/sections/Capabilities.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `Reveal` (Task 5), `SectorBar` (Task 7).
- Produces: `<Capabilities />`.

**Copy source:** `legacy/index.html:202-221`, verbatim.

- [ ] **Step 1: Write `src/sections/Capabilities.tsx`**

```tsx
import { SectorBar } from "../components/telemetry/SectorBar";
import { Reveal } from "../motion/Reveal";

const items = [
  {
    n: "01",
    title: "Interface Design",
    body: "Systems, interaction, and motion designed with engineering precision. Every state, every transition, drawn to spec.",
    progress: 0.92,
    state: "clear" as const,
  },
  {
    n: "02",
    title: "Frontend Engineering",
    body: "Production‑grade React and TypeScript. Fast, accessible, and pixel‑true — shipped, not just designed.",
    progress: 0.86,
    state: "clear" as const,
  },
  {
    n: "03",
    title: "Applied AI",
    body: "LLM‑powered features and agentic workflows woven into real product UX — intelligence that feels invisible.",
    progress: 0.74,
    state: "active" as const,
  },
];

export function Capabilities() {
  return (
    <section
      id="capabilities"
      className="relative scroll-mt-[70px] overflow-hidden bg-raised px-5 py-24 sm:px-8 lg:px-16"
    >
      <div aria-hidden="true" className="grid-rule pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-[1280px]">
        <Reveal className="mb-14">
          <p className="font-data mb-3 text-xs uppercase tracking-[0.28em] text-hot">
            02 / 04 — Capabilities
          </p>
          <h2 className="font-display text-[clamp(44px,6vw,88px)] uppercase leading-[0.9] tracking-[-0.03em]">
            What I do
          </h2>
        </Reveal>

        <div className="flex flex-wrap gap-8">
          {items.map((item, i) => (
            <Reveal key={item.n} delay={i * 0.12} className="min-w-[260px] flex-1 basis-[280px]">
              <div className="hairline shadow-panel flex h-full flex-col bg-float p-6">
                <p className="font-display mb-4 text-[46px] leading-none text-hot">{item.n}</p>
                <h3 className="mb-3 text-[22px] font-semibold text-ink">{item.title}</h3>
                <p className="mb-6 flex-1 text-[15px] leading-[1.7] text-ink-dim">{item.body}</p>
                <SectorBar progress={item.progress} state={item.state} />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Mount it in `src/App.tsx`** — add the import and render `<Capabilities />` after `<About />`.

- [ ] **Step 3: Verify**

Run: `npm test`
Expected: PASS, 25 tests.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: Telemetry capabilities section"
```

---

### Task 13: Work grid section

**Files:**
- Create: `src/sections/Work.tsx`, `src/sections/Work.test.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `work` (Task 8), `Reveal` (Task 5).
- Produces: `<Work />`.

Cards do **not** navigate in this plan — Plan 2 adds the route and morph. They render as `<article>`, not `<a>`, so the page ships no link to nowhere.

- [ ] **Step 1: Write the failing test**

```tsx
// src/sections/Work.test.tsx
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { work } from "../content/work";
import { Work } from "./Work";

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((media: string) => ({
    matches, media, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => vi.restoreAllMocks());

describe("Work", () => {
  it("renders one card per content entry", () => {
    mockMatchMedia(false);
    render(<Work />);
    expect(screen.getAllByRole("article")).toHaveLength(work.length);
  });

  it("renders every title from content, not from markup", () => {
    mockMatchMedia(false);
    render(<Work />);
    for (const item of work) expect(screen.getByText(item.title)).toBeInTheDocument();
  });

  it("ships no dead links while detail routes are out of scope", () => {
    mockMatchMedia(false);
    const { container } = render(<Work />);
    expect(container.querySelectorAll('a[href="#"]')).toHaveLength(0);
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npm test -- Work`
Expected: FAIL — `Failed to resolve import "./Work"`.

- [ ] **Step 3: Write `src/sections/Work.tsx`**

```tsx
import { work } from "../content/work";
import { Reveal } from "../motion/Reveal";

export function Work() {
  return (
    <section id="work" className="relative scroll-mt-[70px] px-5 py-24 sm:px-8 lg:px-16">
      <div className="mx-auto max-w-[1280px]">
        <Reveal className="mb-14 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="font-data mb-3 text-xs uppercase tracking-[0.28em] text-hot">
              03 / 04 — Selected Work
            </p>
            <h2 className="font-display text-[clamp(44px,6vw,88px)] uppercase leading-[0.9] tracking-[-0.03em]">
              Work
            </h2>
          </div>
          <p className="font-data max-w-[280px] text-right text-[11px] uppercase tracking-[0.16em] text-ink-dim">
            Placeholder entries — swap in real case studies from content/work.ts
          </p>
        </Reveal>

        <div className="flex flex-wrap gap-6 lg:gap-9">
          {work.map((item, i) => (
            <Reveal key={item.slug} delay={i * 0.12} className="min-w-[280px] flex-1 basis-[320px]">
              <article className="hairline shadow-panel group h-full bg-raised p-4">
                <div className="hairline relative mb-4 aspect-video overflow-hidden bg-float">
                  <img
                    src={item.cover.src}
                    alt={item.cover.alt}
                    width={item.cover.w}
                    height={item.cover.h}
                    className="h-full w-full object-cover transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-carbon/60 to-transparent"
                  />
                  <span className="font-data absolute left-2.5 top-2.5 z-[2] bg-ink px-2 py-1 text-[10px] tracking-[0.16em] text-carbon">
                    {item.index}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-[20px] font-semibold text-ink">{item.title}</h3>
                  <span className="font-data text-[11px] text-ink-dim">{item.year}</span>
                </div>
                <p className="font-data mt-2 text-[11px] uppercase tracking-[0.1em] text-hot">
                  {item.category}
                </p>
                <p className="mt-3 text-[14px] leading-[1.7] text-ink-dim">{item.summary}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Mount it in `src/App.tsx`** — add the import and render `<Work />` after `<Capabilities />`.

- [ ] **Step 5: Run it to make sure it passes**

Run: `npm test -- Work`
Expected: PASS, 3 tests.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: Telemetry work grid driven by content schema"
```

---

### Task 14: Contact section and footer

**Files:**
- Create: `src/sections/Contact.tsx`, `src/components/layout/Footer.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `Reveal` (Task 5).
- Produces: `<Contact />`, `<Footer />`.

**Copy source:** `legacy/index.html:291-311`, verbatim, including the `hello@jaikarthik.design` address. Social links are `href="#"` in the legacy file; here they render as non-link text until real URLs exist, so the page ships no dead links.

- [ ] **Step 1: Write `src/sections/Contact.tsx`**

```tsx
import { Reveal } from "../motion/Reveal";

const socials = ["GitHub", "LinkedIn", "X"];

export function Contact() {
  return (
    <section
      id="contact"
      className="relative scroll-mt-[70px] overflow-hidden bg-raised px-5 pt-28 sm:px-8 lg:px-16"
    >
      <div aria-hidden="true" className="grid-rule pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-[1280px]">
        <Reveal className="max-w-[900px]">
          <p className="font-data mb-5 text-xs uppercase tracking-[0.28em] text-hot">
            04 / 04 — Contact
          </p>
          <h2 className="font-display text-[clamp(48px,8vw,128px)] uppercase leading-[1.05] tracking-[-0.03em]">
            Let’s build
            <br />
            something fast.
          </h2>
          <p className="mt-7 max-w-[52ch] text-[clamp(15px,1.4vw,19px)] leading-[1.6] text-ink-dim">
            Available for select frontend &amp; AI projects. Send the brief — I’ll reply
            with a plan.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <a
              href="mailto:hello@jaikarthik.design"
              className="shadow-signal inline-flex items-center gap-3 bg-hot px-8 py-4 text-sm font-semibold uppercase tracking-[0.14em] text-ink transition-transform duration-150 hover:-translate-y-px active:translate-y-px"
            >
              hello@jaikarthik.design <span aria-hidden="true" className="font-data">▸</span>
            </a>
            <div className="font-data flex gap-6 text-xs uppercase tracking-[0.16em] text-ink-faint">
              {socials.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Write `src/components/layout/Footer.tsx`**

```tsx
export function Footer() {
  return (
    <footer className="bg-raised px-5 sm:px-8 lg:px-16">
      <div className="font-data mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 border-t border-[rgba(242,244,247,0.08)] py-7 text-[11px] uppercase tracking-[0.16em] text-ink-dim">
        <div className="flex items-center gap-3">
          <span className="font-display hairline inline-flex h-8 w-8 items-center justify-center text-sm text-ink">
            JK
          </span>
          <span>© 2026 Jai Karthik</span>
        </div>
        <span>Designed &amp; built with precision</span>
        <a href="#top" className="transition-colors duration-200 hover:text-ink focus-visible:text-ink">
          Back to top ▴
        </a>
      </div>
    </footer>
  );
}
```

- [ ] **Step 3: Mount both in `src/App.tsx`** — render `<Contact />` after `<Work />`, and `<Footer />` after `</main>`.

- [ ] **Step 4: Verify the whole page renders with no console errors**

Run `npm run dev`, then: `node screenshot.mjs http://localhost:3000 full-page`
Expected: `no console errors`.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: Telemetry contact section and footer"
```

---

### Task 15: Ignition set-piece

**Files:**
- Create: `src/sections/Ignition.tsx`, `src/sections/Ignition.test.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `duration`, `ease` (Task 3); `useReducedMotion` (Task 4); `SectorBar` (Task 7).
- Produces: `<Ignition />`; exported constant `IGNITION_KEY = "jk.ignition.seen"`.

Spec D8: runs **once per session**. Skippable by click, Enter, Space or Escape.

- [ ] **Step 1: Write the failing test**

```tsx
// src/sections/Ignition.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IGNITION_KEY, Ignition } from "./Ignition";

function mockMatchMedia(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((media: string) => ({
    matches, media, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

beforeEach(() => sessionStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("Ignition", () => {
  it("shows on a first visit within the session", () => {
    mockMatchMedia(false);
    render(<Ignition />);
    expect(screen.getByRole("button", { name: /skip intro/i })).toBeInTheDocument();
  });

  it("does not show again once the session has seen it", () => {
    mockMatchMedia(false);
    sessionStorage.setItem(IGNITION_KEY, "1");
    render(<Ignition />);
    expect(screen.queryByRole("button", { name: /skip intro/i })).not.toBeInTheDocument();
  });

  it("is skipped entirely under reduced motion", () => {
    mockMatchMedia(true);
    render(<Ignition />);
    expect(screen.queryByRole("button", { name: /skip intro/i })).not.toBeInTheDocument();
  });

  it("dismisses on Escape and records the session", async () => {
    mockMatchMedia(false);
    const user = userEvent.setup();
    render(<Ignition />);
    await user.keyboard("{Escape}");
    expect(sessionStorage.getItem(IGNITION_KEY)).toBe("1");
  });

  it("dismisses on click", async () => {
    mockMatchMedia(false);
    const user = userEvent.setup();
    render(<Ignition />);
    await user.click(screen.getByRole("button", { name: /skip intro/i }));
    expect(sessionStorage.getItem(IGNITION_KEY)).toBe("1");
  });

  it("never leaves the body scroll-locked after dismissal", async () => {
    mockMatchMedia(false);
    const user = userEvent.setup();
    render(<Ignition />);
    await user.keyboard("{Escape}");
    expect(document.body.style.overflow).toBe("");
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npm test -- Ignition`
Expected: FAIL — `Failed to resolve import "./Ignition"`.

- [ ] **Step 3: Write `src/sections/Ignition.tsx`**

```tsx
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { SectorBar } from "../components/telemetry/SectorBar";
import { duration, ease } from "../motion/tokens";
import { useReducedMotion } from "../motion/useReducedMotion";

export const IGNITION_KEY = "jk.ignition.seen";

const SECTORS = [0, 1, 2, 3, 4];

/**
 * Systems-boot set-piece. Spec D8: once per session, so a reload or a return
 * visit within the session goes straight to the site.
 * Skipped entirely under reduced motion — not shortened, skipped.
 */
export function Ignition() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem(IGNITION_KEY) !== "1";
  });
  const [lit, setLit] = useState(0);

  const dismiss = useCallback(() => {
    sessionStorage.setItem(IGNITION_KEY, "1");
    setOpen(false);
    document.body.style.overflow = "";
  }, []);

  useEffect(() => {
    if (reduced) {
      // Never show, and never leave the body scroll-locked.
      sessionStorage.setItem(IGNITION_KEY, "1");
      setOpen(false);
      document.body.style.overflow = "";
      return;
    }
    if (!open) return;

    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        dismiss();
      }
    };
    window.addEventListener("keydown", onKey);

    const timers = SECTORS.map((_, i) => setTimeout(() => setLit(i + 1), 300 + i * 380));
    timers.push(setTimeout(dismiss, 300 + SECTORS.length * 380 + 700));

    return () => {
      window.removeEventListener("keydown", onKey);
      timers.forEach(clearTimeout);
      document.body.style.overflow = "";
    };
  }, [open, reduced, dismiss]);

  if (reduced) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="button"
          tabIndex={0}
          aria-label="Skip intro animation"
          onClick={dismiss}
          className="fixed inset-0 z-[300] flex cursor-pointer flex-col items-center justify-center gap-10 bg-carbon"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: "-102%" }}
          transition={{ duration: duration.setPiece, ease: ease.exit }}
        >
          <div aria-hidden="true" className="grid-rule pointer-events-none absolute inset-0" />
          <p className="font-data relative text-[11px] uppercase tracking-[0.5em] text-ink-dim">
            Start Procedure
          </p>
          <div aria-hidden="true" className="relative flex w-[min(78vw,560px)] flex-col gap-2">
            {SECTORS.map((i) => (
              <SectorBar key={i} progress={i < lit ? 1 : 0} state={i < lit ? "clear" : "idle"} />
            ))}
          </div>
          <p className="font-display relative text-[clamp(30px,5.5vw,68px)] uppercase tracking-[-0.03em] text-ink">
            {lit >= SECTORS.length ? "Lights Out" : "Stand By"}
          </p>
          <p className="font-data relative text-[10px] uppercase tracking-[0.28em] text-ink-faint">
            Click to skip →
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 4: Mount it in `src/App.tsx`** — add the import and render `<Ignition />` as the first child inside the outer `<div id="top">`.

- [ ] **Step 5: Run it to make sure it passes**

Run: `npm test -- Ignition`
Expected: PASS, 6 tests.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: Ignition set-piece, once per session"
```

---

### Task 16: Scroll choreography and parallax

**Files:**
- Create: `src/motion/Parallax.tsx`
- Modify: `src/sections/Hero.tsx`

**Interfaces:**
- Consumes: `useReducedMotion` (Task 4).
- Produces: `<Parallax rate: number, className?: string, children: ReactNode />` — `rate` is the fraction of scroll distance the layer travels (0.1 subtle, 0.4 strong).

- [ ] **Step 1: Write `src/motion/Parallax.tsx`**

```tsx
import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "./useReducedMotion";

type Props = { rate: number; className?: string; children: ReactNode };

/**
 * Scroll-LINKED depth layer — position tracks scroll continuously rather than
 * firing once on entry. Uses Motion's rAF-batched useScroll; no raw scroll
 * listener anywhere. Static under reduced motion.
 */
export function Parallax({ rate, className, children }: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", `${rate * 100}%`]);

  if (reduced) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="h-full w-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
```

- [ ] **Step 2: Apply three planes in `src/sections/Hero.tsx`**

Add `import { Parallax } from "../motion/Parallax";`, then replace the three decorative layers from Task 10 Step 1 with:

```tsx
      <Parallax rate={0.12} className="pointer-events-none absolute inset-0 z-0">
        <div aria-hidden="true" className="grid-rule h-full w-full" />
      </Parallax>
      <Parallax rate={0.28} className="pointer-events-none absolute inset-0 z-0">
        <div
          aria-hidden="true"
          className="h-full w-full"
          style={{
            background:
              "radial-gradient(120% 90% at 70% 20%, rgba(255,59,48,0.10) 0%, transparent 55%), radial-gradient(90% 70% at 20% 80%, rgba(0,224,164,0.06) 0%, transparent 60%)",
          }}
        />
      </Parallax>
      <div aria-hidden="true" className="grain pointer-events-none absolute inset-0 z-[1] opacity-60" />
```

- [ ] **Step 3: Verify**

Run: `npm test`
Expected: PASS, 34 tests.

Run: `node screenshot.mjs http://localhost:3000 parallax`
Expected: `no console errors`.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: scroll-linked parallax depth planes"
```

---

### Task 17: Cursor reticle

**Files:**
- Create: `src/components/ui/CursorReticle.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `spring` (Task 3); `useReducedMotion` (Task 4).
- Produces: `<CursorReticle />`.

- [ ] **Step 1: Write `src/components/ui/CursorReticle.tsx`**

```tsx
import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { spring } from "../../motion/tokens";
import { useReducedMotion } from "../../motion/useReducedMotion";

/**
 * Decorative crosshair that follows a fine pointer. Purely ornamental — it
 * never conveys state on its own, and is absent for coarse pointers, touch,
 * and reduced motion.
 */
export function CursorReticle() {
  const reduced = useReducedMotion();
  const [fine, setFine] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    setFine(window.matchMedia("(pointer: fine)").matches);
  }, []);

  useEffect(() => {
    if (!fine || reduced) return;
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine, reduced, x, y]);

  if (!fine || reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[400] h-6 w-6 -translate-x-1/2 -translate-y-1/2"
      style={{ x: sx, y: sy }}
    >
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-hot/60" />
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-hot/60" />
    </motion.div>
  );
}
```

- [ ] **Step 2: Mount it in `src/App.tsx`** — add the import and render `<CursorReticle />` as the last child of the outer `<div id="top">`.

- [ ] **Step 3: Verify**

Run: `npm test`
Expected: PASS, 34 tests.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: decorative cursor reticle for fine pointers"
```

---

### Task 18: Verification round

Spec §9. Bounded: **one batched inspection round, one batched fix, one confirming round, stop.** No open-ended polishing.

**Files:**
- Modify: whatever the inspection round surfaces.
- Create: `docs/superpowers/plans/2026-08-01-telemetry-rebuild-followups.md` (only if defects survive the confirming round).

- [ ] **Step 1: Run the full suite and the type check**

```bash
npm test
npm run build
```

Expected: all tests pass; `tsc -b` reports no errors.

- [ ] **Step 2: Capture the batched inspection round — desktop and mobile together**

```bash
npm run dev
node screenshot.mjs http://localhost:3000 desktop 1440 900
node screenshot.mjs http://localhost:3000 mobile 390 844
```

Expected: two PNGs in `temporary screenshots/`, both reporting `no console errors`.

- [ ] **Step 3: Read both screenshots and list every defect in one pass**

Read each PNG with the Read tool. Check against Global Constraints: exact palette hex, three distinct depth planes, expanded display type, tabular figures aligned, `--hot` absent from body copy, no flat shadows. Also check spacing rhythm, mobile reflow, and text truncation. **Write the complete defect list before making any edit.**

- [ ] **Step 4: Fix every listed defect in one batch, then commit**

```bash
git add -A && git commit -m "fix: batched defects from inspection round"
```

- [ ] **Step 5: Run the confirming round, then stop**

```bash
node screenshot.mjs http://localhost:3000 desktop-confirm 1440 900
node screenshot.mjs http://localhost:3000 mobile-confirm 390 844
```

Read both. If defects remain, record them in `docs/superpowers/plans/2026-08-01-telemetry-rebuild-followups.md` rather than starting another fix cycle.

- [ ] **Step 6: Verify the reduced-motion path by hand**

In Chrome DevTools: Rendering → "Emulate CSS prefers-reduced-motion: reduce", then hard-reload.
Expected: no Ignition overlay, no parallax travel, counters at final values immediately, no cursor reticle, all content visible, page scrollable.

- [ ] **Step 7: Verify keyboard traversal by hand**

Tab through the whole page from the top.
Expected: every interactive element takes focus in visual order with a visible `2px` `--hot` outline offset `3px`; no focus trap; `Back to top` returns focus sensibly.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "chore: verification round complete"
```

---

## Self-Review

**Spec coverage.** §4.1 palette → Task 2. §4.2 depth → Task 2 (`hairline`, `shadow-panel`, `shadow-signal`), applied throughout Tasks 10–14. §4.3 type → Task 1 Step 6 (five faces) + Task 2. §4.4 materials → Task 2 (`grain`, `grid-rule`) + Task 10 (radial gradients). §5.1 unit boundaries → Tasks 3–8. §6.1 tokens → Task 3. §6.2 items 1/2/3/4/7 → Tasks 15/9/16/6/5. §6.2 item 8 cursor → Task 17. §6.3 constraints → Global Constraints. §6.4 reduced motion → Task 4 plus every consuming component. §7 schema → Task 8. §8 a11y → Tasks 2, 15, 18. §9 verification → Task 18.

**Deliberate gaps, deferred to Plan 2 and stated in Scope:** §6.2 item 5's `layoutId` morph and item 6's route transition; §5.2 routing and its two edge cases; §7 detail pages; §8's route-change live region.

**One coverage gap found and left open by design:** §6.2 item 2 says the progress rail is "tinted by scroll velocity". Task 9 implements segment fill but not velocity tinting, because `useVelocity` needs real scroll behaviour to tune against. This is the first entry for the Task 18 follow-ups file.

**Type consistency.** `WorkItem`/`Media` (Task 8) are consumed unchanged in Task 13. `SectorBar`'s `progress`/`state` signature (Task 7) matches its use in Tasks 12 and 15. `Reveal`'s `delay`/`className` (Task 5) matches Tasks 10–14. `Counter`'s `to`/`decimals` (Task 6) matches Task 10. `useReducedMotion()` returns `boolean` at every consumption site. `IGNITION_KEY` is exported from Task 15 and imported by its own test only.

**Placeholder scan.** No TBD/TODO. Every code step carries complete code. Section copy is sourced by exact file and line range from `legacy/index.html` rather than restated, which is a precise instruction, not a placeholder.
