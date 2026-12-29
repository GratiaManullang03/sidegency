// Canonical breakpoints in px (CODE_PRINCIPLES §8.2). Mirror of `--breakpoint-*` in
// src/styles/global.css; change both together.
export const BP = { sm: 480, md: 760, lg: 900, xl: 1024, '2xl': 1440 } as const;

// Media queries for gsap.matchMedia and matchMedia(). Range syntax, so `desktop` and
// `compact` never overlap or leave a 1px gap.
export const MQ = {
  /** Pinned scroll scenes (tracks A, process) run from here up. */
  desktop: `(width >= ${BP.lg}px)`,
  compact: `(width < ${BP.lg}px)`,
  /** Pinned scenes of the medieval style: they also need room for their text. */
  pinned: `(width >= ${BP.lg}px) and (height >= 640px)`,
  /** Full nav without burger, hero terminal and receipt mocks. */
  wide: `(width >= ${BP.xl}px)`,
  fine: '(hover: hover) and (pointer: fine)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
} as const;
