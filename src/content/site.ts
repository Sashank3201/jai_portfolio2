/**
 * Every real-world datum about the person, in one place.
 *
 * Two rules this file enforces:
 *
 * 1. **A link renders only when its `href` is non-empty.** Dead `href="#"`
 *    anchors are what made earlier versions read as a mockup.
 * 2. **Nothing here claims work that does not exist.** Previous copy invented
 *    four case studies, "38 shipped", "7 years" and a client-availability line.
 *    There are no shipped projects yet, so the page says what is true and is
 *    short instead of padded.
 *
 * All of this is meant to be edited. Replace the copy in your own voice.
 */

export type Social = { label: string; href: string };

export const site = {
  name: "Jai Karthik",
  initials: "JK",
  role: "Frontend engineer & designer",

  /** One line, under the name. Plain, not marketing. */
  intro:
    "I build fast, precise interfaces in React and TypeScript — and I care as much about how they feel as how they run.",

  /** Two short paragraphs. Honest about where things stand. */
  about: [
    "I'm a frontend engineer and designer. Most of what I enjoy sits in the overlap: design systems, motion, and the small details that decide whether an interface feels considered or merely finished.",
    "Right now I'm building my own projects and working my way deeper into applied AI — LLM-powered features and the interaction patterns they need. I'm looking for a team where I can do that alongside people who care about craft.",
  ],

  // TODO(jai): confirm which address is correct. This one is inherited from the
  // original design file. Blank it and the Contact CTA falls back to socials.
  email: "hello@jaikarthik.design",

  /** Fill in a URL and the link appears. Leave it "" and it stays hidden. */
  socials: [
    { label: "GitHub", href: "" },
    { label: "LinkedIn", href: "" },
    { label: "X", href: "" },
  ] satisfies Social[],

  based: "India",
  status: "Open to work",
} as const;

/** What I do — three areas, described without claiming delivery history. */
export const craft = [
  {
    n: "01",
    title: "Interface design",
    body: "Design systems, layout, and the states nobody remembers to draw. I work in the browser rather than only in Figma, so what I design is what ships.",
    items: ["Design systems", "Interaction", "Motion", "Prototyping"],
  },
  {
    n: "02",
    title: "Frontend engineering",
    body: "React and TypeScript, written to be read. Accessible by default, fast because it was built that way rather than optimised afterwards.",
    items: ["React", "TypeScript", "Tailwind", "Accessibility"],
  },
  {
    n: "03",
    title: "Applied AI",
    body: "The part I'm actively learning: putting LLM features into real products, and designing the interaction patterns that make them trustworthy instead of magic.",
    items: ["LLM features", "Prompt design", "Agentic UX"],
  },
];

/** Tools, stated plainly. */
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
