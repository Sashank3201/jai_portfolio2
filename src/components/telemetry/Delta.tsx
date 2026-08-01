type Props = { value: number; decimals?: number; className?: string };

/**
 * Signed delta readout. Colour is redundant with the glyph and the sign, so the
 * meaning survives for colour-blind users and in greyscale.
 */
export function Delta({ value, decimals = 3, className = "" }: Props) {
  const magnitude = Math.abs(value).toFixed(decimals);

  const { glyph, tone, sign } =
    value > 0
      ? { glyph: "▲", tone: "text-sector-grn", sign: "+" }
      : value < 0
        ? { glyph: "▼", tone: "text-hot", sign: "-" }
        : { glyph: "—", tone: "text-ink-dim", sign: "" };

  return (
    <span className={`font-data ${tone} ${className}`.trim()}>
      {glyph} {sign}
      {magnitude}
    </span>
  );
}
