import { describe, expect, it } from "vitest";
import {
  aerofoilOutline,
  circleRadius,
  defaultParams,
  inverseJoukowski,
  isInsideBody,
  velocityAt,
  type FlowParams,
} from "./flow";

const p: FlowParams = { ...defaultParams, speed: 1, alpha: 0.12 };

describe("Joukowski map", () => {
  it("inverts itself", () => {
    // Round-trip a point known to be outside the circle.
    const zeta: [number, number] = [1.9, 1.3];
    const c = p.c;
    const d = zeta[0] * zeta[0] + zeta[1] * zeta[1];
    const z: [number, number] = [
      zeta[0] + (c * c * zeta[0]) / d,
      zeta[1] - (c * c * zeta[1]) / d,
    ];
    const [br, bi] = inverseJoukowski(z[0], z[1], c);
    expect(br).toBeCloseTo(zeta[0], 6);
    expect(bi).toBeCloseTo(zeta[1], 6);
  });

  it("produces a closed outline", () => {
    const pts = aerofoilOutline(p, 120);
    expect(pts).toHaveLength(120);
    const [x0, y0] = pts[0];
    const [xn, yn] = pts[pts.length - 1];
    // Last point steps one increment short of the first, so they are adjacent
    // rather than identical.
    expect(Math.hypot(xn - x0, yn - y0)).toBeLessThan(0.35);
  });

  it("keeps the circle passing through the trailing edge", () => {
    // The sharp trailing edge only exists if the circle touches zeta = c.
    const R = circleRadius(p);
    expect(Math.hypot(p.c - p.mux, p.muy)).toBeCloseTo(R, 12);
  });
});

describe("velocity field", () => {
  it("converges to the freestream far upstream", () => {
    const [vx, vy] = velocityAt(-400, 3, p);
    expect(vx).toBeCloseTo(p.speed * Math.cos(p.alpha), 3);
    // Looser on vy than on vx by design. A lifting section trails a bound
    // vortex whose induced velocity decays only as 1/r, so the crossflow is
    // still ~1e-3 out here — that residual is the physics, not error.
    expect(vy).toBeCloseTo(p.speed * Math.sin(p.alpha), 2);
  });

  it("sheds a far field that decays like a vortex, not faster", () => {
    // Doubling the distance should halve the residual crossflow. This pins the
    // circulation term: drop the Kutta condition and the section stops lifting,
    // and this ratio collapses toward 1.
    const free = p.speed * Math.sin(p.alpha);
    const near = Math.abs(velocityAt(-200, 0, p)[1] - free);
    const far = Math.abs(velocityAt(-400, 0, p)[1] - free);
    expect(near / far).toBeGreaterThan(1.8);
    expect(near / far).toBeLessThan(2.2);
  });

  it("accelerates over the upper surface at positive incidence", () => {
    // This is the whole reason the colour ramp reads as lift rather than as a
    // gradient: the flow really is faster above than below.
    const above = velocityAt(0, 0.55, p);
    const below = velocityAt(0, -0.55, p);
    const speedAbove = Math.hypot(above[0], above[1]);
    const speedBelow = Math.hypot(below[0], below[1]);
    expect(speedAbove).toBeGreaterThan(speedBelow);
  });

  it("exceeds the freestream somewhere over the body", () => {
    const [vx, vy] = velocityAt(0, 0.55, p);
    expect(Math.hypot(vx, vy)).toBeGreaterThan(p.speed);
  });

  it("never returns NaN across a dense grid", () => {
    // The inverse map has a branch cut between the foci; this sweep is the
    // guard against it leaking NaN into particle positions, which would
    // silently blank the canvas.
    for (let x = -6; x <= 6; x += 0.05) {
      for (let y = -4; y <= 4; y += 0.05) {
        const [vx, vy] = velocityAt(x, y, p);
        expect(Number.isFinite(vx)).toBe(true);
        expect(Number.isFinite(vy)).toBe(true);
      }
    }
  });

  it("is symmetric about y=0 for an uncambered section at zero incidence", () => {
    const sym: FlowParams = { ...defaultParams, alpha: 0, muy: 0, mux: -0.1 };
    const above = velocityAt(0.4, 0.7, sym);
    const below = velocityAt(0.4, -0.7, sym);
    expect(Math.hypot(...above)).toBeCloseTo(Math.hypot(...below), 9);
  });
});

describe("body test", () => {
  it("places the origin inside the section and a distant point outside", () => {
    expect(isInsideBody(0, 0, p)).toBe(true);
    expect(isInsideBody(-50, 20, p)).toBe(false);
  });
});
