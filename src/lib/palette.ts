// The ten locked brand colours (CODE_PRINCIPLES §6.1) for places CSS variables cannot reach:
// GSAP tweens, the theme-color meta, favicon and OG image. Mirror of the raw tokens in
// src/styles/tokens.css; palette.test.ts fails if the two drift apart.
export const PALETTE = {
  aBg: '#0B1020',
  aSurface: '#151B33',
  aPrimary: '#5B5FFF',
  aAccent: '#00E5C3',
  aText: '#F2F4FF',
  bTeal: '#0F3D3E',
  bSaffron: '#F2A900',
  bTerracotta: '#D9593D',
  bSand: '#F6EBDD',
  bCharcoal: '#1F2326',
} as const;

export type PaletteName = keyof typeof PALETTE;

/** Threads and inks of the medieval style, next to the five Side B colours (CLAUDE.md, "Dua gaya").
    Only for artwork drawn by scripts; CSS shades live in src/styles/medieval/tokens.css. */
export const MEDIEVAL_THREADS = {
  sandShade: '#EBDDCB',
  tealShade: '#164849',
  saffronShade: '#E39E00',
  terracottaShade: '#CB4F34',
  charcoalShade: '#2A2F33',
  straw: '#F0CD78',
  strawShade: '#E6C26C',
  ochre: '#C99234',
  ochreShade: '#BE882C',
  moss: '#2C6860',
  mossShade: '#286058',
  sage: '#788E68',
  sageShade: '#70865F',
  umber: '#5C4826',
  umberShade: '#544121',
  backing: '#2B2A22',
  ink: '#061D21',
  route: '#B53C22',
} as const;
