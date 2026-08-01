/**
 * Every real-world datum about the person, in one place.
 *
 * The rule this file exists to enforce: **a link renders only when its `href`
 * is non-empty.** Dead `href="#"` anchors are what made the previous build's
 * social row read as a mockup. Leave a slot blank and it simply does not
 * appear — nothing on the page is ever a dud.
 */

export type Social = { label: string; href: string };

export const site = {
  name: "Jai Karthik",
  initials: "JK",
  role: "Frontend Designer × AI",
  title: "Jai Karthik — Frontend Designer × AI",

  tagline:
    "Crafting high-performance interfaces where design precision meets applied intelligence — engineered like a race car, detailed like a blueprint.",

  bio: {
    lead: "I'm a frontend designer who builds what I design — where interface craft meets applied AI.",
    body: [
      "I turn complex, data-heavy systems into interfaces that feel fast, precise, and effortless. From design systems and motion to shipping production React, I obsess over the details most people never notice — and the speed everyone feels.",
      "Lately that means weaving LLM-powered features and agentic workflows into real product UX, without losing the human touch.",
    ],
  },

  // TODO(jai): confirm which address is correct. This one is inherited from the
  // original design file; the account this was built from is a different one.
  // Blank it out and the Contact CTA falls back to the socials row.
  email: "hello@jaikarthik.design",

  /** Fill in a URL and the link appears. Leave it "" and it stays hidden. */
  socials: [
    { label: "GitHub", href: "" },
    { label: "LinkedIn", href: "" },
    { label: "X", href: "" },
  ] satisfies Social[],

  /** Shown in the Formation Lap driver card. Nothing here is a metric claim. */
  based: "India",
  availability: "Open to select frontend & AI projects",
} as const;

/** Only the socials that actually point somewhere. */
export function liveSocials(): Social[] {
  return site.socials.filter((s) => s.href.trim().length > 0);
}
