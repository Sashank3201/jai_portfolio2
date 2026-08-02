import { describe, expect, it } from "vitest";
import { getWork, work } from "./work";

describe("work content", () => {
  it("ships four concept entries", () => {
    expect(work).toHaveLength(4);
  });

  it("gives every entry a unique slug", () => {
    expect(new Set(work.map((w) => w.slug)).size).toBe(work.length);
  });

  it("gives every cover non-empty alt text", () => {
    for (const item of work) expect(item.cover.alt.length).toBeGreaterThan(0);
  });

  // Binding decision D3: the racing angle is taste, not portfolio work. The car
  // photography is atmosphere only and must never be presented as a case study.
  // One of those files is watermarked by another designer, which makes this a
  // credit question, not just a design one.
  it("never uses a car image as a cover", () => {
    for (const item of work) {
      if (item.cover.kind === "image") expect(item.cover.src).not.toMatch(/car-/);
    }
  });

  // The whole point of BlueprintCover: no cover may depend on a third-party
  // placeholder service, or on the network at all.
  it("never sources a cover from an external URL", () => {
    for (const item of work) {
      if (item.cover.kind === "image") expect(item.cover.src).not.toMatch(/^https?:/);
    }
  });

  it("assigns every entry a tyre compound", () => {
    for (const item of work) {
      expect(["soft", "medium", "hard", "inter", "wet"]).toContain(item.compound);
    }
  });

  it("finds an entry by slug", () => {
    expect(getWork(work[0].slug)?.title).toBe(work[0].title);
  });

  it("returns undefined for an unknown slug", () => {
    expect(getWork("no-such-project")).toBeUndefined();
  });
});
