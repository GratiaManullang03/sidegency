// Bundles of tracks. Source: archive/legacy/index.html 96-98.
// Each card lists every track (labels from TRACKS[].shortTitle) and highlights the ones in `tracks`.
import type { TrackId } from './tracks';
import type { AccentToken, SectionHeadingContent } from './types';

export interface Mixtape {
  /** Mono label, e.g. `MIXTAPE 01`. */
  readonly label: string;
  readonly title: string;
  /** Tracks highlighted on hover, focus or tap (`data-t`). */
  readonly tracks: readonly TrackId[];
  /** Recipe printed next to the reels. */
  readonly formula: string;
  readonly accent: AccentToken;
}

export const MIXTAPES = {
  heading: { tag: 'MIXTAPES', label: 'Bundles', title: 'Two mixtapes' },
  items: [
    {
      label: 'MIXTAPE 01',
      title: 'Foreign brand entering Indonesia',
      tracks: ['A1', 'B1', 'B2'],
      formula: 'A1 + B1 + B2',
      accent: 'c3',
    },
    {
      label: 'MIXTAPE 02',
      title: 'Online business that wants to sell',
      tracks: ['A2', 'A3', 'B2'],
      formula: 'A2 or A3 + B2',
      accent: 'c1',
    },
  ],
} as const satisfies { heading: SectionHeadingContent; items: readonly Mixtape[] };
