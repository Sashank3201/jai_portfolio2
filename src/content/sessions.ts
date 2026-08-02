/**
 * The race weekend. One source of truth for the timing tower, the nav and the
 * section headers, so a renamed session can never drift between them.
 *
 * Eight acts now rather than five. Three of the new ones exist because they can
 * be written honestly without a shipped portfolio: a process walkthrough, a
 * Q&A, and a present-tense "what I'm doing now".
 *
 * `pos` is the display numeral; `short` is what the tower shows; `label` is the
 * full session name used in section headers. `inNav` keeps the top bar from
 * growing to eight links.
 */
export type Session = {
  id: string;
  pos: string;
  short: string;
  label: string;
  world: "night" | "day";
  inNav?: boolean;
};

export const sessions: Session[] = [
  { id: "top", pos: "00", short: "Grid", label: "Starting Grid", world: "night" },
  { id: "about", pos: "01", short: "Formation", label: "Formation Lap", world: "day", inNav: true },
  { id: "capabilities", pos: "02", short: "Setup", label: "Setup Sheet", world: "day", inNav: true },
  { id: "process", pos: "03", short: "Pit Wall", label: "Pit Wall", world: "day", inNav: true },
  { id: "work", pos: "04", short: "Race", label: "Race", world: "day", inNav: true },
  { id: "radio", pos: "05", short: "Radio", label: "Team Radio", world: "day" },
  { id: "garage", pos: "06", short: "Garage", label: "In the Garage", world: "day" },
  { id: "contact", pos: "07", short: "Podium", label: "Podium", world: "night", inNav: true },
];
