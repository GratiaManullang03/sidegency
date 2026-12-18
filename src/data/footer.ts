// Footer copy. Source: archive/legacy/index.html 137-143. Links live in nav.ts (FOOTER_LINKS),
// social links and the wordmark name in site.ts.

export const FOOTER = {
  eject: '▲ Eject',
  /** Rendered as `© <year> <SITE.name>. <credit>`; the year is filled at build and refreshed by JS. */
  credit: 'Made in Indonesia, side by side.',
} as const satisfies { eject: string; credit: string };
