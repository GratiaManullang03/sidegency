// Service tracks. Source: archive/legacy/index.html 73-94 (cards) and 97 (short titles).
// Side A (TRACKS_A, TRACKLISTS.A) is owned by T2.3; Side B (TRACKS_B, TRACKLISTS.B) by T2.4.
import type { AccentToken, SectionHeadingContent, Side } from './types';

export type TrackId = 'A1' | 'A2' | 'A3' | 'B1' | 'B2';
export type SideATrackId = Extract<TrackId, `A${string}`>;
export type SideBTrackId = Extract<TrackId, `B${string}`>;

interface TrackBase {
  /** Running time printed as `A1 / 03:42`. */
  readonly duration: string;
  readonly title: string;
  readonly description: string;
  /** Name used in the mixtape track lists. */
  readonly shortTitle: string;
}

// ---- Side A mocks ----

/** A1: floating layout layers. Positions are presentational and belong to the component CSS. */
export interface LayoutMock {
  readonly kind: 'layout';
  readonly title: string;
  readonly layers: readonly { readonly label: string; readonly fill: 'c1' | 'c2' | 'sf' }[];
}

/** A2: sprint board. `isMoving` marks the card that slides between columns (`.cd.mv`). */
export interface BoardMock {
  readonly kind: 'board';
  readonly title: string;
  readonly columns: readonly {
    readonly label: string;
    readonly cards: readonly { readonly text: string; readonly isMoving?: true }[];
  }[];
  readonly stamp: string;
}

/** A3: chatbot exchange. */
export interface ChatMock {
  readonly kind: 'chat';
  readonly title: string;
  readonly question: string;
  readonly answer: string;
  readonly source: string;
}

export interface SideATrack extends TrackBase {
  readonly id: SideATrackId;
  readonly accent: AccentToken;
  readonly mock: LayoutMock | BoardMock | ChatMock;
}

// ---- Side B mocks ----

/** B1: brand cleared for the Indonesian marketplace. */
export interface ListingMock {
  readonly kind: 'listing';
  readonly brand: string;
  readonly brandMeta: string;
  readonly stamp: string;
  readonly product: { readonly name: string; readonly detail: string };
}

/** B2: creator cards and the commission counter. */
export interface CreatorsMock {
  readonly kind: 'creators';
  readonly creators: readonly { readonly handle: string; readonly followers: string }[];
  /** Markup shows the final amount; the script counts up to it with `formatRupiah`. */
  readonly commission: { readonly label: string; readonly amount: number };
}

export interface SideBTrack extends TrackBase {
  readonly id: SideBTrackId;
  readonly mock: ListingMock | CreatorsMock;
}

export type Track = SideATrack | SideBTrack;

export interface Tracklist extends SectionHeadingContent {
  /** Second line of the J-card spine (`A1 · Build`); only Side A cards have a spine. */
  readonly spine?: string;
}

export const TRACKLISTS = {
  A: {
    tag: 'SIDE A',
    label: 'Digital',
    count: '03 tracks',
    title: 'Tracklist: build',
    spine: 'Build',
  },
  B: { tag: 'SIDE B', label: 'Marketing', count: '02 tracks', title: 'Tracklist: sell' },
} as const satisfies Record<Side, Tracklist>;

export const TRACKS_A = [
  {
    id: 'A1',
    duration: '03:42',
    title: "Sites that don't look like sites",
    description:
      'Landing pages and websites with serious animation. For brands and startups that want to look different and still load fast.',
    shortTitle: 'Website that sells',
    accent: 'c1',
    mock: {
      kind: 'layout',
      title: 'yourbrand.com',
      layers: [
        { label: 'Hero', fill: 'c1' },
        { label: 'Product', fill: 'c2' },
        { label: '0.9s load', fill: 'sf' },
      ],
    },
  },
  {
    id: 'A2',
    duration: '04:10',
    title: 'Your MVP, in weeks',
    description:
      "Custom MVPs and web apps, built from zero for startups and non-technical founders. A founder's 6-week MVP is a normal Tuesday.",
    shortTitle: 'Custom web app',
    accent: 'c2',
    mock: {
      kind: 'board',
      title: 'sprint board',
      columns: [
        {
          label: 'Week 1',
          cards: [{ text: 'Login + roles' }, { text: 'Order flow #204', isMoving: true }],
        },
        { label: 'Week 4', cards: [{ text: 'Payments' }] },
        { label: 'Shipped', cards: [{ text: 'Admin panel' }] },
      ],
      stamp: 'Shipped',
    },
  },
  {
    id: 'A3',
    duration: '02:58',
    title: 'Bots that know your business',
    description:
      'AI chatbots and assistants trained on your own data. A booking bot for a clinic, or an assistant that answers staff questions from internal files.',
    shortTitle: 'AI chatbot',
    accent: 'c1',
    mock: {
      kind: 'chat',
      title: 'Klinik Sehat bot',
      question: 'Any slots tomorrow after 3pm?',
      answer: 'Yes: 15:30 and 16:15 with dr. Ayu.',
      source: 'FROM: schedule_sheet.csv',
    },
  },
] as const satisfies readonly SideATrack[];

export const TRACKS_B = [
  {
    id: 'B1',
    duration: '03:15',
    title: 'Foreign brand? Welcome to Indonesia.',
    description:
      'We run your TikTok Shop and marketplace store, write the product listings and handle local coordination. A skincare brand with 40 products gets 40 clean listings, not a headache.',
    shortTitle: 'Market entry',
    mock: {
      kind: 'listing',
      brand: 'NORDIC GLOW',
      brandMeta: 'EU · 40 SKU',
      stamp: 'Cleared for Indonesia',
      product: { name: 'Glow Serum 30ml', detail: 'Rp 189.000 · stock 214 · ★ 4.8' },
    },
  },
  {
    id: 'B2',
    duration: '02:47',
    title: 'Creators who actually sell',
    description:
      'We find, approach, negotiate with and manage creators and KOLs who promote your brand.',
    shortTitle: 'Creators & KOLs',
    mock: {
      kind: 'creators',
      creators: [
        { handle: '@dinda.reviews', followers: '48K' },
        { handle: '@raka.finds', followers: '112K' },
        { handle: '@nadia.haul', followers: '27K' },
      ],
      commission: { label: 'Commission earned', amount: 2_450_000 },
    },
  },
] as const satisfies readonly SideBTrack[];

/** All tracks in page order (A1-A3, then B1-B2). */
export const TRACKS: readonly Track[] = [...TRACKS_A, ...TRACKS_B];
