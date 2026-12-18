// Selected work wall. Source: archive/legacy/index.html 107-111.
import type { SectionHeadingContent } from './types';

export interface CaseStudy {
  /** Mono label, e.g. `CASE 01 · PLACEHOLDER`. */
  readonly label: string;
  readonly client: string;
  /** Big text on the poster art block. */
  readonly art: string;
  readonly summary: string;
  readonly metric: string;
}

export const WORK = {
  heading: { tag: 'SELECTED WORK', label: 'Placeholders', title: 'The wall' },
  cases: [
    // PLACEHOLDER: case study from the legacy site, replace with real work (CODE_PRINCIPLES §21)
    {
      label: 'CASE 01 · PLACEHOLDER',
      client: 'Nordic Glow',
      art: '40 SKU',
      summary: 'Marketplace launch for a skincare brand.',
      metric: '+38% orders',
    },
    // PLACEHOLDER: case study from the legacy site, replace with real work (CODE_PRINCIPLES §21)
    {
      label: 'CASE 02 · PLACEHOLDER',
      client: 'Klinik Sehat',
      art: 'BOT',
      summary: 'Booking assistant on clinic schedule data.',
      metric: '120 chats/wk',
    },
    // PLACEHOLDER: case study from the legacy site, replace with real work (CODE_PRINCIPLES §21)
    {
      label: 'CASE 03 · PLACEHOLDER',
      client: 'Kopi Tuan',
      art: '6 WK',
      summary: 'Ordering MVP for a coffee roaster.',
      metric: 'Shipped in 6 wks',
    },
  ],
} as const satisfies { heading: SectionHeadingContent; cases: readonly CaseStudy[] };
