// Script of the assistant demo. It is not connected to a model: the page says so in its caption.
import type { Lang } from './types';

/** `note` is the index in `notes` an answer comes from, or null when the notes do not cover it. */
export interface Answer {
  readonly text: string;
  readonly note: number | null;
}

export type AnswerId = 'start' | 'store' | 'builder' | 'cost' | 'creators' | 'where' | 'unknown';

/** Answers with a ready-made question button, in the order they are shown. */
export const SUGGESTED = ['start', 'store', 'builder', 'cost'] as const satisfies AnswerId[];
export type SuggestedId = (typeof SUGGESTED)[number];

export interface ChatScript {
  readonly notes: readonly string[];
  readonly questions: Readonly<Record<SuggestedId, string>>;
  readonly answers: Readonly<Record<AnswerId, Answer>>;
}

export const CHAT = {
  en: {
    notes: [
      'Gratia builds websites, web apps and AI assistants.',
      'Piere runs TikTok Shop and marketplace stores for foreign brands.',
      'Piere finds, contacts and manages creators, affiliates and KOLs.',
      'Enter Indonesia bundle: local website, store, creators.',
      'Clients can be abroad or in Indonesia.',
    ],
    questions: {
      start: "We're a brand abroad. Where do we start?",
      store: 'Can you run our TikTok Shop?',
      builder: 'Who would build our app?',
      cost: 'What does it cost?',
    },
    answers: {
      start: {
        text: 'With the Enter Indonesia bundle: a local website, a store that Piere runs, and creators to promote it.',
        note: 3,
      },
      store: {
        text: 'Yes. Piere runs TikTok Shop and marketplace stores for foreign brands, including the listings.',
        note: 1,
      },
      builder: {
        text: 'Gratia. The same person builds the websites and the AI assistants.',
        note: 0,
      },
      cost: {
        text: "That isn't in my notes, so I won't guess. Send a letter below and ask them directly.",
        note: null,
      },
      creators: {
        text: 'Piere finds creators, affiliates and KOLs that fit, contacts them and manages them for you.',
        note: 2,
      },
      where: { text: 'Both. Clients can be abroad or in Indonesia.', note: 4 },
      unknown: {
        text: "That isn't in my notes, so I won't guess. Send a letter below and ask them directly.",
        note: null,
      },
    },
  },
  id: {
    notes: [
      'Gratia membangun website, web app, dan asisten AI.',
      'Piere mengurus TikTok Shop dan toko marketplace untuk brand luar negeri.',
      'Piere mencari, menghubungi, dan mengelola kreator, affiliate, dan KOL.',
      'Paket Masuk Indonesia: website lokal, toko, kreator.',
      'Klien boleh dari luar negeri atau dari Indonesia.',
    ],
    questions: {
      start: 'Kami brand luar negeri. Mulai dari mana?',
      store: 'Bisa urus TikTok Shop kami?',
      builder: 'Siapa yang membangun aplikasi kami?',
      cost: 'Berapa biayanya?',
    },
    answers: {
      start: {
        text: 'Dari paket Masuk Indonesia: website lokal, toko yang dijalankan Piere, dan kreator untuk promosi.',
        note: 3,
      },
      store: {
        text: 'Bisa. Piere mengurus TikTok Shop dan toko marketplace untuk brand luar negeri, termasuk listing produknya.',
        note: 1,
      },
      builder: {
        text: 'Gratia. Orang yang sama juga membangun website dan asisten AI.',
        note: 0,
      },
      cost: {
        text: 'Itu tidak ada di catatan saya, jadi saya tidak akan menebak. Kirim surat di bawah dan tanyakan langsung.',
        note: null,
      },
      creators: {
        text: 'Piere mencari kreator, affiliate, dan KOL yang cocok, menghubungi, dan mengelola mereka untuk Anda.',
        note: 2,
      },
      where: { text: 'Bisa keduanya. Klien boleh dari luar negeri atau dari Indonesia.', note: 4 },
      unknown: {
        text: 'Itu tidak ada di catatan saya, jadi saya tidak akan menebak. Kirim surat di bawah dan tanyakan langsung.',
        note: null,
      },
    },
  },
} as const satisfies Record<Lang, ChatScript>;

/** First match wins, in both languages at once; anything else gets `unknown`. */
export const CHAT_KEYWORDS: readonly (readonly [pattern: RegExp, answer: AnswerId])[] = [
  [/cost|price|pricing|budget|how much|rate|biaya|harga|berapa/i, 'cost'],
  [/creator|kreator|kol\b|affiliat|afiliasi|influenc/i, 'creators'],
  [/tik ?tok|shopee|tokopedia|marketplace|store|toko|listing|\bshop\b/i, 'store'],
  [/bundle|paket|enter|start|mulai|launch|expand|masuk/i, 'start'],
  [/where|based|local|lokal|abroad|foreign|luar negeri|country|negara/i, 'where'],
  [/app|web|site|mvp|chatbot|\bai\b|build|bangun|buat|who|siapa/i, 'builder'],
];
