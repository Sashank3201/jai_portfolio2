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
