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
