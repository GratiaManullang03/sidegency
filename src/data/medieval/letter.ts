// Topics in the letter's select. Buttons elsewhere on the page preselect one by id.
import type { Lang } from './types';

export const TOPIC_IDS = [
  'website',
  'app',
  'assistant',
  'selling',
  'creators',
  'enter-indonesia',
  'sell-online',
  'other',
] as const;

export type TopicId = (typeof TOPIC_IDS)[number];

export const TOPICS = {
  en: {
    website: 'an animated website',
    app: 'an MVP or web app',
    assistant: 'a chatbot or AI assistant',
    selling: 'selling in Indonesia',
    creators: 'creators, affiliates and KOLs',
    'enter-indonesia': 'the Enter Indonesia bundle',
    'sell-online': 'the Sell online bundle',
    other: 'something else',
  },
  id: {
    website: 'website beranimasi',
    app: 'MVP atau web app',
    assistant: 'chatbot atau asisten AI',
    selling: 'berjualan di Indonesia',
    creators: 'kreator, affiliate, dan KOL',
    'enter-indonesia': 'paket Masuk Indonesia',
    'sell-online': 'paket Jualan online',
    other: 'hal lain',
  },
} as const satisfies Record<Lang, Record<TopicId, string>>;
