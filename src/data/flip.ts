// The flip between Side A and Side B. Source: archive/legacy/index.html 85-86.
import type { Side } from './types';

export interface CassetteFace {
  readonly title: string;
  readonly label: string;
}

export const FLIP = {
  /** aria-label of the section. */
  label: 'Flip the tape from Side A to Side B',
  /** Heading shown before the blinds close. */
  front: 'Flip the tape.',
  /** Heading shown after the flip. */
  back: 'Now sell it.',
  cassette: {
    A: { title: 'Side A', label: 'SIDE A · 60 MIN' },
    B: { title: 'Side B', label: 'SIDE B · 60 MIN' },
  },
} as const satisfies {
  label: string;
  front: string;
  back: string;
  cassette: Record<Side, CassetteFace>;
};
