/**
 * The race weekend. One source of truth for the timing tower, the nav and the
 * section headers, so a renamed session can never drift between them.
 *
 * `pos` is the display numeral; `short` is what the tower shows at rest and the
 * nav shows on mobile; `label` is the full session name used in headings.
 */
export type Session = {
  id: string;
  pos: string;
  short: string;
  label: string;
  /** Which world the session sits in — drives nothing at runtime, but keeps the
   *  act structure legible in one place. */
  world: "night" | "day";
};

export const sessions: Session[] = [
  { id: "top", pos: "00", short: "Grid", label: "Starting Grid", world: "night" },
  { id: "about", pos: "01", short: "Formation", label: "Formation Lap", world: "day" },
  { id: "capabilities", pos: "02", short: "Setup", label: "Setup Sheet", world: "day" },
  { id: "work", pos: "03", short: "Race", label: "Race", world: "day" },
  { id: "contact", pos: "04", short: "Podium", label: "Podium", world: "night" },
];
