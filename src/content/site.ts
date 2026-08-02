import type { Compound } from "../components/ui/BlueprintCover";

/**
 * Every real-world datum, and all copy, in one place.
 *
 * Two rules this file enforces:
 *
 * 1. **A link renders only when its `href` is non-empty.** Dead `href="#"`
 *    anchors are what made an early version read as a mockup.
 * 2. **Nothing here claims work that does not exist.** Earlier copy carried a
 *    "38 shipped / 7 years" stat line and a client-availability claim. There
 *    are no shipped projects yet, so the Race section is explicitly concept
 *    studies and the Garage section is written in the present tense.
 *
 * All of this is meant to be edited.
 */

export type Social = { label: string; href: string };

export const site = {
  name: "Jai Karthik",
  initials: "JK",
  role: "Frontend × AI",

  tagline:
    "I build fast, precise interfaces in React and TypeScript — engineered like a race car, detailed like a blueprint.",

  bio: {
    lead: "I'm a frontend engineer and designer, and most of what I enjoy sits in the overlap.",
    body: [
      "Design systems, motion, and the small details that decide whether an interface feels considered or merely finished. I work in the browser rather than only in Figma, so what I design is what ships.",
      "Right now I'm building my own projects and working deeper into applied AI — LLM-powered features and the interaction patterns they need to feel trustworthy rather than magic.",
    ],
  },

  // TODO(jai): confirm which address is correct. Inherited from the original
  // design file. Blank it and the Contact CTA falls back to the socials row.
  email: "hello@jaikarthik.design",

  /** Fill in a URL and the link appears. Leave it "" and it stays hidden. */
  socials: [
    { label: "GitHub", href: "" },
    { label: "LinkedIn", href: "" },
    { label: "X", href: "" },
  ] satisfies Social[],

  based: "India",
  availability: "Open to work",
} as const;

/* --- 02 Setup Sheet ------------------------------------------------------ */

export type CraftRow = {
  n: string;
  title: string;
  compound: Compound;
  compoundLabel: string;
  body: string;
  stack: string[];
};

/**
 * Compound is a qualitative axis, not a score. An earlier version rated these
 * 0.92 / 0.86 / 0.74 on progress bars — numbers nobody measured, presented as
 * if someone had.
 */
export const craft: CraftRow[] = [
  {
    n: "01",
    title: "Interface Design",
    compound: "soft",
    compoundLabel: "Soft — highest grip, shortest stint",
    body: "Design systems, layout, and the states nobody remembers to draw. Every transition specified rather than improvised.",
    stack: ["Design systems", "Interaction", "Motion", "Prototyping"],
  },
  {
    n: "02",
    title: "Frontend Engineering",
    compound: "hard",
    compoundLabel: "Hard — built to go the distance",
    body: "React and TypeScript, written to be read. Accessible by default, fast because it was built that way rather than optimised afterwards.",
    stack: ["React", "TypeScript", "Tailwind", "Motion", "Accessibility"],
  },
  {
    n: "03",
    title: "Applied AI",
    compound: "inter",
    compoundLabel: "Intermediate — for changing conditions",
    body: "The part I'm actively learning: putting LLM features into real products, and designing the patterns that make them trustworthy instead of magic.",
    stack: ["LLM features", "Prompt design", "Agentic UX"],
  },
];

/* --- 03 Pit Wall --------------------------------------------------------- */

export const process = [
  {
    n: "01",
    title: "Brief",
    body: "Work out what actually has to be true. Most bad interfaces are answers to a question nobody checked.",
  },
  {
    n: "02",
    title: "Sketch",
    body: "Structure and states before surface. Layout, hierarchy, and every state the happy path forgets — empty, loading, error, too much data.",
  },
  {
    n: "03",
    title: "Build",
    body: "Straight into the browser. Design decisions that survive contact with real type, real content and real viewport widths are the only ones worth keeping.",
  },
  {
    n: "04",
    title: "Ship",
    body: "Measure it. Accessibility, contrast, reduced motion and layout at the widths nobody tested. Then fix what the measurement finds.",
  },
];

/* --- 05 Team Radio ------------------------------------------------------- */

export const radio = [
  {
    q: "What are you looking for?",
    a: "A team where craft is the point rather than an afterthought — somewhere I can work on interface and applied AI together, and learn from people who are further along than me.",
  },
  {
    q: "What do you actually build with?",
    a: "React and TypeScript, Tailwind, Motion for anything that moves, Vite. I write my own components rather than assembling someone else's, because the details are the job.",
  },
  {
    q: "How do you work?",
    a: "In the browser, early. I'd rather have a rough thing running on day one than a beautiful static mock on day five — a mock can't tell you it breaks at 1280px.",
  },
  {
    q: "Why the racing thing?",
    a: "Taste, not portfolio. Formula 1 is the clearest example I know of engineering where a tenth of a second is worth a season of work. That's the standard I want for interfaces.",
  },
];

/* --- 06 In the Garage ---------------------------------------------------- */

/** Present tense on purpose — a truthful "recent activity" section for someone
 *  with nothing shipped yet. */
export const garage = [
  {
    label: "Building",
    title: "This site",
    body: "A scroll-linked colour inversion, generated section drawings, and a verification suite that measures contrast against rendered pixels rather than nominal values.",
  },
  {
    label: "Learning",
    title: "Applied AI in product UX",
    body: "How LLM features should behave when they're wrong — streaming, citations, undo, and the interaction patterns that make a confident machine legible.",
  },
  {
    label: "Reading",
    title: "Refactoring UI · Inclusive Components",
    body: "Two books that keep proving the boring detail is the whole difference between competent and considered.",
  },
];

export const stack = [
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Motion",
  "Vite",
  "Node.js",
  "Figma",
  "Git",
];

/** Only the socials that actually point somewhere. */
export function liveSocials(): Social[] {
  return site.socials.filter((s) => s.href.trim().length > 0);
}
