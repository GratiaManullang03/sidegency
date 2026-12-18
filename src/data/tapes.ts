// Tilted marquee strips. Source: archive/legacy/index.html 67 (start) and 136 (end).
import type { Side } from './types';

export interface TapeStrip {
  /** Theme of the strip; the end strip has a single sand-backed tape. */
  readonly side: Side;
  readonly text: string;
}

export const TAPES = {
  /** Under the hero: one strip per side. */
  start: [
    { side: 'A', text: 'Side A · Build ·' },
    { side: 'B', text: 'Side B · Sell ·' },
  ],
  /** Before the footer. */
  end: [{ side: 'B', text: 'End of side B · Press eject ·' }],
  /** Copies rendered in markup; the tapes script clones more until the strip is wide enough. */
  repeat: 8,
} as const satisfies {
  start: readonly TapeStrip[];
  end: readonly TapeStrip[];
  repeat: number;
};
