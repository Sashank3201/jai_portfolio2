/**
 * Potential flow around a Joukowski aerofoil.
 *
 * This is the actual complex-analysis solution, not noise dressed up to look
 * like air. It matters for two reasons:
 *
 * 1. It ties the hero to the rest of the site. `ui/BlueprintCover.tsx` already
 *    draws real NACA 4-digit sections on every work cover; showing air moving
 *    over an aerofoil makes those one idea rather than two decorations.
 * 2. The physics does the art direction. Colour maps speed, and the places
 *    where the flow genuinely accelerates — over the upper surface, around the
 *    leading edge — are exactly the places that should glow. Faked noise has to
 *    be hand-tuned to look plausible; this is plausible for free.
 *
 * Method: solve flow past a circle (where the answer is classical), then map
 * the circle to an aerofoil with z = ζ + c²/ζ. Velocities transform by the
 * derivative of that map.
 *
 * Pure module — no React, no canvas. Tested in flow.test.ts.
 */

export type FlowParams = {
  /** Freestream speed, world units per second. */
  speed: number;
  /** Angle of attack, radians. Positive pitches the nose up. */
  alpha: number;
  /** Joukowski constant. The aerofoil spans roughly ±2c along x. */
  c: number;
  /** Circle-centre offset. Negative x thickens, positive y adds camber. */
  mux: number;
  muy: number;
};

export const defaultParams: FlowParams = {
  speed: 1,
  alpha: 0.09,
  c: 1,
  mux: -0.09,
  muy: 0.08,
};

/** Circle radius implied by the offset — the circle must pass through ζ = c so
 *  the map produces a sharp trailing edge rather than a blunt one. */
export function circleRadius(p: FlowParams): number {
  return Math.hypot(p.c - p.mux, p.muy);
}

/**
 * Circulation set by the Kutta condition: the value that moves the rear
 * stagnation point onto the trailing edge. Without it the solution is still
 * valid mathematically but wrong physically — the flow wraps around the sharp
 * edge, and nothing lifts.
 */
export function circulation(p: FlowParams): number {
  const R = circleRadius(p);
  const beta = Math.asin(clamp(p.muy / R, -1, 1));
  return 4 * Math.PI * p.speed * R * Math.sin(p.alpha + beta);
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Complex square root, principal branch. */
function csqrt(re: number, im: number): [number, number] {
  const r = Math.hypot(re, im);
  // Guard the r + re cancellation on the negative real axis.
  const a = Math.sqrt(Math.max((r + re) / 2, 0));
  const b = Math.sqrt(Math.max((r - re) / 2, 0));
  return [a, im < 0 ? -b : b];
}

function cdiv(ar: number, ai: number, br: number, bi: number): [number, number] {
  const d = br * br + bi * bi;
  if (d === 0) return [0, 0];
  return [(ar * br + ai * bi) / d, (ai * br - ar * bi) / d];
}

/**
 * Inverse Joukowski map: recover the circle-plane point from a physical point.
 *
 * z = ζ + c²/ζ is two-to-one, so this picks the root outside the circle — the
 * one describing the exterior flow. This is the fragile step in the whole
 * module (the branch cut runs along the segment between the foci), which is why
 * flow.test.ts sweeps a dense grid looking for NaN.
 */
export function inverseJoukowski(
  zr: number,
  zi: number,
  c: number
): [number, number] {
  const [sr, si] = csqrt(zr * zr - zi * zi - 4 * c * c, 2 * zr * zi);
  const plus: [number, number] = [(zr + sr) / 2, (zi + si) / 2];
  const minus: [number, number] = [(zr - sr) / 2, (zi - si) / 2];
  return Math.hypot(plus[0], plus[1]) >= Math.hypot(minus[0], minus[1]) ? plus : minus;
}

/**
 * Flow velocity at a physical point.
 *
 * Returns [vx, vy]. Inside the aerofoil the field is meaningless, so callers
 * get the freestream back and are expected to cull those particles.
 */
export function velocityAt(
  x: number,
  y: number,
  p: FlowParams
): [number, number] {
  const R = circleRadius(p);
  const [zetaR, zetaI] = inverseJoukowski(x, y, p.c);

  // Distance from the circle centre. Inside means the point is in the body.
  const dr = zetaR - p.mux;
  const di = zetaI - p.muy;
  const rho = Math.hypot(dr, di);
  if (!Number.isFinite(rho) || rho < R * 1.001) {
    return [p.speed * Math.cos(p.alpha), p.speed * Math.sin(p.alpha)];
  }

  const cosA = Math.cos(p.alpha);
  const sinA = Math.sin(p.alpha);

  // dW/dζ = U(e^{-iα} − R²e^{iα}/(ζ−μ)²) + iΓ/(2π(ζ−μ))
  const [inv2r, inv2i] = cdiv(1, 0, dr * dr - di * di, 2 * dr * di);
  const R2 = R * R;
  let wr = p.speed * (cosA - R2 * (cosA * inv2r - sinA * inv2i));
  let wi = p.speed * (-sinA - R2 * (cosA * inv2i + sinA * inv2r));

  const gamma = circulation(p);
  const [invr, invi] = cdiv(1, 0, dr, di);
  // i·Γ/2π · 1/(ζ−μ)  →  multiplying by i swaps and negates.
  wr += (-gamma / (2 * Math.PI)) * invi;
  wi += (gamma / (2 * Math.PI)) * invr;

  // dz/dζ = 1 − c²/ζ²
  const [z2r, z2i] = cdiv(1, 0, zetaR * zetaR - zetaI * zetaI, 2 * zetaR * zetaI);
  const dzr = 1 - p.c * p.c * z2r;
  const dzi = -p.c * p.c * z2i;

  // Physical velocity is the conjugate of (dW/dζ)/(dz/dζ).
  const [vr, vi] = cdiv(wr, wi, dzr, dzi);
  if (!Number.isFinite(vr) || !Number.isFinite(vi)) {
    return [p.speed * cosA, p.speed * sinA];
  }
  return [vr, -vi];
}

/** True when a physical point lies inside the aerofoil body. */
export function isInsideBody(x: number, y: number, p: FlowParams): boolean {
  const R = circleRadius(p);
  const [zr, zi] = inverseJoukowski(x, y, p.c);
  const rho = Math.hypot(zr - p.mux, zi - p.muy);
  return !Number.isFinite(rho) || rho < R * 1.001;
}

/**
 * The aerofoil outline in physical coordinates — the circle, mapped.
 * Used to draw the silhouette and to seed the leading-edge glow.
 */
export function aerofoilOutline(p: FlowParams, steps = 160): Array<[number, number]> {
  const R = circleRadius(p);
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const zr = p.mux + R * Math.cos(t);
    const zi = p.muy + R * Math.sin(t);
    const d = zr * zr + zi * zi;
    pts.push([zr + (p.c * p.c * zr) / d, zi - (p.c * p.c * zi) / d]);
  }
  return pts;
}
