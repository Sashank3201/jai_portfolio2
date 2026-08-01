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
 * PLACEHOLDER CONTENT. Titles, categories and summaries are invented and carry
 * no claim about real work. Replace wholesale when real case studies exist —
 * no markup changes required.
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
