import { useId, useMemo } from "react";

export type Compound = "soft" | "medium" | "hard" | "inter" | "wet";

const COMPOUND_HEX: Record<Compound, string> = {
  soft: "#E10600",
  medium: "#FFD60A",
  hard: "#F5F6F7",
  inter: "#00E0A4",
  wet: "#0090FF",
};

type Props = {
  /** Any stable string. The same seed always draws the same figure. */
  seed: string;
  compound?: Compound;
  /** Stamped into the title block. */
  index?: string;
  title?: string;
  className?: string;
};

const W = 1600;
const H = 900;

/** Deterministic 32-bit string hash (FNV-1a). */
function hash(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32 — small, fast, and stable across engines. */
function rng(state: number) {
  let a = state;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * NACA 4-digit aerofoil half-thickness. This is the real formula, not a
 * hand-waved curve — it is what makes the outline read as *drawn to spec*
 * rather than doodled.
 */
function thickness(x: number, t: number): number {
  return (
    5 *
    t *
    (0.2969 * Math.sqrt(x) -
      0.126 * x -
      0.3516 * x * x +
      0.2843 * x * x * x -
      0.1015 * x * x * x * x)
  );
}

/** Mean camber line and its slope angle. */
function camber(x: number, m: number, p: number): [number, number] {
  if (m === 0) return [0, 0];
  if (x < p) {
    return [(m / (p * p)) * (2 * p * x - x * x), (2 * m / (p * p)) * (p - x)];
  }
  const q = (1 - p) * (1 - p);
  return [(m / q) * (1 - 2 * p + 2 * p * x - x * x), ((2 * m) / q) * (p - x)];
}

function aerofoil(m: number, p: number, t: number, chord: number, steps = 90) {
  const upper: Array<[number, number]> = [];
  const lower: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    // Cosine spacing clusters points at the leading edge, where curvature is.
    const x = (1 - Math.cos((i / steps) * Math.PI)) / 2;
    const yt = thickness(x, t);
    const [yc, slope] = camber(x, m, p);
    const th = Math.atan(slope);
    upper.push([(x - yt * Math.sin(th)) * chord, -(yc + yt * Math.cos(th)) * chord]);
    lower.push([(x + yt * Math.sin(th)) * chord, -(yc - yt * Math.cos(th)) * chord]);
  }
  const pts = [...upper, ...lower.reverse()];
  return pts.map((pt, i) => `${i === 0 ? "M" : "L"}${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`).join("");
}

/**
 * Generated cover artwork — a parametric technical drawing, seeded from the
 * work item's slug.
 *
 * This exists to replace `https://placehold.co/1600x900`. Four grey rectangles
 * were the single loudest "unfinished" signal on the page. Every figure here is
 * computed, so it is crisp at any size, costs no network request, and reads as
 * deliberate artwork rather than a missing asset.
 *
 * Construction linework inherits `currentColor`, so a cover drawn on carbon and
 * the same cover drawn on paper both stay legible through the world inversion.
 */
export function BlueprintCover({
  seed,
  compound = "soft",
  index,
  title,
  className,
}: Props) {
  const uid = useId().replace(/:/g, "");
  const accent = COMPOUND_HEX[compound];

  const fig = useMemo(() => {
    const rand = rng(hash(seed));
    const m = 0.02 + rand() * 0.06; // max camber
    const p = 0.3 + rand() * 0.25; // camber position
    const t = 0.1 + rand() * 0.1; // max thickness
    const chord = 880 + rand() * 260;
    const aoa = -(4 + rand() * 11); // angle of attack, degrees
    const hubR = 74 + rand() * 34;
    const slats = 2 + Math.floor(rand() * 3);
    const hatchAngle = 30 + Math.floor(rand() * 4) * 15;
    const cx = 470 + rand() * 90;
    const cy = 400 + rand() * 70;
    return {
      path: aerofoil(m, p, t, chord),
      chord,
      aoa,
      hubR,
      slats,
      hatchAngle,
      cx,
      cy,
      spec: {
        camber: (m * 100).toFixed(1),
        pos: (p * 10).toFixed(0),
        thick: (t * 100).toFixed(0),
        aoa: Math.abs(aoa).toFixed(1),
      },
    };
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      role="presentation"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={`grid-${uid}`} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.14" />
        </pattern>
        <pattern
          id={`hatch-${uid}`}
          width="9"
          height="9"
          patternUnits="userSpaceOnUse"
          patternTransform={`rotate(${fig.hatchAngle})`}
        >
          <line x1="0" y1="0" x2="0" y2="9" stroke={accent} strokeWidth="1.1" opacity="0.5" />
        </pattern>
        <marker
          id={`tick-${uid}`}
          viewBox="0 0 10 10"
          refX="5"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M2 2L8 8M8 2L2 8" stroke="currentColor" strokeWidth="1.4" opacity="0.7" />
        </marker>
      </defs>

      {/* Sheet */}
      <rect width={W} height={H} fill={`url(#grid-${uid})`} opacity="0.85" />
      <rect
        x="26"
        y="26"
        width={W - 52}
        height={H - 52}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.3"
      />

      {/* Centrelines */}
      <g stroke="currentColor" strokeWidth="1" opacity="0.24" strokeDasharray="26 8 4 8">
        <line x1="26" y1={fig.cy} x2={W - 26} y2={fig.cy} />
        <line x1={fig.cx} y1="26" x2={fig.cx} y2={H - 26} />
      </g>

      {/* Aerofoil section — the primary figure */}
      <g transform={`translate(${fig.cx} ${fig.cy}) rotate(${fig.aoa})`}>
        <path d={fig.path} fill={`url(#hatch-${uid})`} stroke={accent} strokeWidth="3" />
        {/* Chord line */}
        <line
          x1="0"
          y1="0"
          x2={fig.chord}
          y2="0"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.45"
          strokeDasharray="14 7"
        />
        {/* Slat / element splits */}
        {Array.from({ length: fig.slats }, (_, i) => {
          const x = (fig.chord * (i + 1)) / (fig.slats + 1);
          return (
            <line
              key={i}
              x1={x}
              y1={-90}
              x2={x}
              y2={70}
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.28"
            />
          );
        })}
      </g>

      {/* Construction hubs */}
      {[
        [fig.cx - 40, H - 190],
        [fig.cx + fig.chord * 0.86, H - 190],
      ].map(([hx, hy], i) => (
        <g key={i} stroke="currentColor" fill="none">
          <circle cx={hx} cy={hy} r={fig.hubR} strokeWidth="1.6" opacity="0.4" />
          <circle cx={hx} cy={hy} r={fig.hubR * 0.58} strokeWidth="1.2" opacity="0.3" />
          <circle cx={hx} cy={hy} r={fig.hubR * 0.16} strokeWidth="1.2" opacity="0.55" />
          <line
            x1={hx - fig.hubR - 18}
            y1={hy}
            x2={hx + fig.hubR + 18}
            y2={hy}
            strokeWidth="1"
            opacity="0.3"
            strokeDasharray="18 6 3 6"
          />
          <line
            x1={hx}
            y1={hy - fig.hubR - 18}
            x2={hx}
            y2={hy + fig.hubR + 18}
            strokeWidth="1"
            opacity="0.3"
            strokeDasharray="18 6 3 6"
          />
        </g>
      ))}

      {/* Chord dimension */}
      <g stroke="currentColor" opacity="0.65">
        <line
          x1={fig.cx}
          y1="150"
          x2={fig.cx + fig.chord}
          y2="150"
          strokeWidth="1.2"
          markerStart={`url(#tick-${uid})`}
          markerEnd={`url(#tick-${uid})`}
        />
        <line x1={fig.cx} y1="132" x2={fig.cx} y2="168" strokeWidth="1" />
        <line
          x1={fig.cx + fig.chord}
          y1="132"
          x2={fig.cx + fig.chord}
          y2="168"
          strokeWidth="1"
        />
      </g>
      <text
        x={fig.cx + fig.chord / 2}
        y="134"
        textAnchor="middle"
        fill="currentColor"
        opacity="0.8"
        fontSize="26"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
      >
        {fig.chord.toFixed(0)} mm
      </text>

      {/* Leading-edge callout */}
      <g stroke={accent} strokeWidth="1.6" opacity="0.9" fill="none">
        <circle cx={fig.cx} cy={fig.cy} r="34" />
        <line x1={fig.cx + 24} y1={fig.cy - 24} x2={fig.cx + 128} y2={fig.cy - 118} />
      </g>
      <text
        x={fig.cx + 136}
        y={fig.cy - 118}
        fill={accent}
        fontSize="24"
        letterSpacing="3"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
      >
        LE R{(fig.hubR / 12).toFixed(1)}
      </text>

      {/* Title block */}
      <g transform={`translate(${W - 486} ${H - 168})`}>
        <rect
          width="440"
          height="122"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.45"
        />
        <line x1="0" y1="44" x2="440" y2="44" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <line x1="286" y1="0" x2="286" y2="122" stroke="currentColor" strokeWidth="1" opacity="0.35" />
        <text
          x="18"
          y="31"
          fill="currentColor"
          opacity="0.9"
          fontSize="25"
          letterSpacing="2"
          fontFamily="JetBrains Mono, ui-monospace, monospace"
        >
          {(title ?? seed).slice(0, 20).toUpperCase()}
        </text>
        <text
          x="18"
          y="79"
          fill="currentColor"
          opacity="0.55"
          fontSize="20"
          letterSpacing="2"
          fontFamily="JetBrains Mono, ui-monospace, monospace"
        >
          NACA {fig.spec.camber}/{fig.spec.pos}
        </text>
        <text
          x="18"
          y="107"
          fill="currentColor"
          opacity="0.55"
          fontSize="20"
          letterSpacing="2"
          fontFamily="JetBrains Mono, ui-monospace, monospace"
        >
          AOA {fig.spec.aoa}°  ·  T{fig.spec.thick}
        </text>
        <text
          x="302"
          y="31"
          fill="currentColor"
          opacity="0.55"
          fontSize="20"
          letterSpacing="2"
          fontFamily="JetBrains Mono, ui-monospace, monospace"
        >
          FIG
        </text>
        <text
          x="302"
          y="100"
          fill={accent}
          fontSize="58"
          fontFamily="JetBrains Mono, ui-monospace, monospace"
        >
          {index ?? "—"}
        </text>
      </g>

      {/* Sheet stamp */}
      <text
        x="48"
        y="72"
        fill="currentColor"
        opacity="0.45"
        fontSize="20"
        letterSpacing="6"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
      >
        SECTION STUDY · SCALE 1:8
      </text>
    </svg>
  );
}
