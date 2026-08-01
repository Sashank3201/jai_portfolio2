import type { Compound } from "../components/ui/BlueprintCover";

export type Media = { src: string; alt: string; w: number; h: number };

/**
 * A cover is either a real image or a generated technical drawing.
 *
 * The `blueprint` arm is not a fallback for a missing asset — it is the
 * artwork. It replaced `https://placehold.co/1600x900`, whose four grey
 * rectangles were the loudest unfinished signal on the previous build.
 */
export type Cover =
  | { kind: "blueprint"; seed: string; alt: string }
  | ({ kind: "image" } & Media);

export type WorkSection = { heading: string; body: string; media?: Media };

export type WorkItem = {
  /** URL segment, reserved for a future /work/:slug route. */
  slug: string;
  /** Display index, e.g. "01". */
  index: string;
  title: string;
  year: string;
  category: string;
  /** Tyre compound — a real coding axis, not decoration. Soft is the most
   *  aggressive/experimental work; hard is the most durable and systemic. */
  compound: Compound;
  summary: string;
  cover: Cover;
  sections: WorkSection[];
};

/**
 * CONCEPT ENTRIES. Titles, categories and summaries are invented and carry no
 * claim about real client work — every card is flagged CONCEPT in the UI so the
 * page never implies otherwise. Replace wholesale when real case studies exist;
 * no markup changes required.
 */
export const work: WorkItem[] = [
  {
    slug: "signal-desk",
    index: "01",
    title: "Signal Desk",
    year: "2025",
    category: "Interface System",
    compound: "soft",
    summary: "A dense monitoring surface that stays readable at a glance under load.",
    cover: { kind: "blueprint", seed: "signal-desk", alt: "Generated section study, figure 01" },
    sections: [
      { heading: "Brief", body: "Concept study — brief to be written." },
      { heading: "Approach", body: "Concept study — approach to be written." },
    ],
  },
  {
    slug: "vector-console",
    index: "02",
    title: "Vector Console",
    year: "2025",
    category: "Product UI",
    compound: "medium",
    summary: "Configuration tooling rebuilt around defaults that hold up.",
    cover: {
      kind: "blueprint",
      seed: "vector-console",
      alt: "Generated section study, figure 02",
    },
    sections: [
      { heading: "Brief", body: "Concept study — brief to be written." },
      { heading: "Approach", body: "Concept study — approach to be written." },
    ],
  },
  {
    slug: "relay",
    index: "03",
    title: "Relay",
    year: "2024",
    category: "Applied AI",
    compound: "inter",
    summary: "An assistive flow that shows its reasoning without stealing focus.",
    cover: { kind: "blueprint", seed: "relay", alt: "Generated section study, figure 03" },
    sections: [
      { heading: "Brief", body: "Concept study — brief to be written." },
      { heading: "Approach", body: "Concept study — approach to be written." },
    ],
  },
  {
    slug: "grid-atlas",
    index: "04",
    title: "Grid Atlas",
    year: "2024",
    category: "Design System",
    compound: "hard",
    summary: "Tokens, primitives and docs that survived three product teams.",
    cover: { kind: "blueprint", seed: "grid-atlas", alt: "Generated section study, figure 04" },
    sections: [
      { heading: "Brief", body: "Concept study — brief to be written." },
      { heading: "Approach", body: "Concept study — approach to be written." },
    ],
  },
];

export function getWork(slug: string): WorkItem | undefined {
  return work.find((item) => item.slug === slug);
}
