// Tilted marquee strips. Source: archive/legacy/index.html 67 (start) and 137 (end).
// Each entry is one tape; its position picks the look (first: accent, second: saffron).

export const TAPES = {
  /** Under the hero: Side A crosses Side B. */
  start: ['Side A · Build ·', 'Side B · Sell ·'],
  /** Before the footer: one tape bookends the strip under the hero. */
  end: ['End of side B · Press eject ·'],
  /** Copies rendered in markup; the tapes script clones more until the strip is wide enough. */
  repeat: 8,
} as const satisfies {
  start: readonly string[];
  end: readonly string[];
  repeat: number;
};
