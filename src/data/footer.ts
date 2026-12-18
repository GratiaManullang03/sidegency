// Footer copy. Source: archive/legacy/index.html 137-143. Links live in nav.ts (FOOTER_LINKS),
// social links and the wordmark name in site.ts.

export const FOOTER = {
  /** Back-to-top button. The glyph is decorative; `label` is the accessible name. */
  eject: { glyph: '▲', text: 'Eject', label: 'Eject: back to top' },
  /** Rendered as `© <year> <SITE.name>. <credit>`; the year is filled at build and refreshed by JS. */
  credit: 'Made in Indonesia, side by side.',
} as const satisfies {
  eject: { glyph: string; text: string; label: string };
  credit: string;
};
