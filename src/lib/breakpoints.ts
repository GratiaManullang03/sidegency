// Canonical breakpoints (CODE_PRINCIPLES §8.2). Mirror of @theme in global.css.
export const BP = { sm: 480, md: 760, lg: 900, xl: 1024, '2xl': 1440 } as const;

export const MQ = {
  desktop: `(width >= ${BP.lg}px)`,
  compact: `(width < ${BP.lg}px)`,
  wide: `(width >= ${BP.xl}px)`,
  fine: '(hover: hover) and (pointer: fine)',
  reducedMotion: '(prefers-reduced-motion: reduce)',
} as const;
