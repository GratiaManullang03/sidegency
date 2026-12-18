// Hero content. Source: archive/legacy/index.html 37-65.
import { NAV_CTA, type NavLink } from './nav';
import type { RichText, Side } from './types';

/** One part of the mono eyebrow line, in display order. `icon` renders inside `<i>`. */
export type HeroEyebrowPart =
  | { readonly kind: 'tag'; readonly text: string; readonly icon?: string }
  | { readonly kind: 'meta'; readonly text: string };

export interface HeroLayer {
  readonly side: Side;
  readonly eyebrow: readonly HeroEyebrowPart[];
  /** Giant kinetic word, one entry per `.ln` line. */
  readonly word: readonly string[];
}

export interface HeroSticker {
  readonly text: string;
  readonly variant: 's1' | 's2' | 's3';
  /** Parallax factor read from `data-depth`. */
  readonly depth: number;
  /** Desktop position from the legacy inline style; mobile overrides live in CSS. */
  readonly position:
    | { readonly top: string; readonly left: string }
    | { readonly top: string; readonly right: string };
}

export interface ReceiptLine {
  readonly label: string;
  readonly value: string;
}

export const HERO = {
  /** Visually hidden `<h1 id="h1" class="sr">`. */
  heading: 'Build it. Sell it.',
  /** Visually hidden summary under the heading. */
  summary: 'Side A builds it. Side B sells it. Two people, one studio, zero handoff meetings.',
  /** `.hx-sub` (both layers) and `.hx-sub2` (compact screens). */
  sub: [
    { text: 'Side A builds it. Side B sells it.', emphasis: 'strong' },
    { text: ' Two people, one studio, zero handoff meetings.' },
  ],
  layers: {
    A: {
      side: 'A',
      eyebrow: [
        { kind: 'tag', text: 'REC', icon: '●' },
        { kind: 'meta', text: 'A1 / 03:42 · SideGency · Indonesia' },
      ],
      word: ['Build', 'it.'],
    },
    B: {
      side: 'B',
      eyebrow: [
        { kind: 'meta', text: 'B1 / 03:15 · Market entry · Creators' },
        { kind: 'tag', text: 'SIDE B' },
      ],
      word: ['Sell', 'it.'],
    },
  },
  /** Side A mock: terminal. Each line is rich text; the blinking caret is markup, not content. */
  terminal: {
    title: 'side-a.sh',
    lines: [
      [{ text: '$ new mvp --client kopi-tuan' }],
      [{ text: '✓', emphasis: 'strong' }, { text: ' login + roles' }],
      [{ text: '✓', emphasis: 'strong' }, { text: ' order flow' }],
      [{ text: '✓', emphasis: 'strong' }, { text: ' payments' }],
      [{ text: '$ deploy --prod' }],
      [{ text: '▲ live · 0.9s load', emphasis: 'strong' }],
    ],
  },
  /** Side B mock: marketplace receipt. */
  receipt: {
    title: 'Order #0412 · TikTok Shop',
    lines: [
      { label: 'Glow Serum 30ml ×2', value: '378.000' },
      { label: 'Toner 100ml ×3', value: '447.000' },
      { label: 'Via @raka.finds', value: 'KOL' },
    ],
    total: { label: 'Total', value: 'Rp 825.000' },
    stamp: 'Sold',
  },
  seam: {
    label: 'Move the seam between Side A and Side B',
    mark: 'A|B',
    hint: 'drag',
  },
  ctas: {
    tracklist: { label: 'See the tracklist ↓', href: '#tA' },
    start: NAV_CTA,
  },
  stickers: [
    { text: 'Now booking', variant: 's1', depth: 0.6, position: { top: '15%', left: '39%' } },
    { text: 'From Indonesia', variant: 's2', depth: 1, position: { top: '52%', right: '5vw' } },
    { text: '2 people', variant: 's3', depth: 0.4, position: { top: '31%', left: '46%' } },
  ],
  hint: '◀ drag the seam ▶ · Scroll = PLAY ▶',
} as const satisfies {
  heading: string;
  summary: string;
  sub: RichText;
  layers: Record<Side, HeroLayer>;
  terminal: { title: string; lines: readonly RichText[] };
  receipt: { title: string; lines: readonly ReceiptLine[]; total: ReceiptLine; stamp: string };
  seam: { label: string; mark: string; hint: string };
  ctas: { tracklist: NavLink; start: NavLink };
  stickers: readonly HeroSticker[];
  hint: string;
};
