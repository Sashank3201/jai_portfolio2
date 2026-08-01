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
