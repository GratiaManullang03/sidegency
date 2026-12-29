// The sample product in the MVP section: a made-up boat company, labelled as a sample on the page.
import type { Lang } from './types';

export const DEPARTURES = ['08:30', '16:45', '19:30'] as const;

/** Free seats per day (rows) and trip (columns) before the visitor books anything. */
export const SEATS = [
  [6, 3, 1],
  [4, 2, 5],
  [8, 0, 3],
] as const;

export const SAMPLE_APP = {
  en: {
    days: ['Fri', 'Sat', 'Sun'],
    trips: ['Harbour to Reef Point', 'Sunset round the bay', 'Night squid fishing'],
  },
  id: {
    days: ['Jum', 'Sab', 'Min'],
    trips: ['Pelabuhan ke Reef Point', 'Senja keliling teluk', 'Mancing cumi malam'],
  },
} as const satisfies Record<Lang, { days: readonly string[]; trips: readonly string[] }>;
