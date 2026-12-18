import type { MotionContext } from './context';
import { $$ } from './dom';
import { cut, kin } from './motion';

const SKEW_MAX_DEG = 9;
const SKEW_PER_VELOCITY = -0.4;
const SKEW_S = 0.35;

/** Section heads: letters rise in (KINETIC), labels wipe on (CUT), headings lean with scroll speed. */
export function initHeadings(ctx: MotionContext): void {
  for (const line of $$('.h2x .ln')) kin(line, line.closest('section') ?? line);
  for (const label of $$('.sh')) cut(label, label);
  if (!ctx.isReducedMotion) leanWithVelocity(ctx);
}

// headings lean when you scroll fast
function leanWithVelocity({ gsap, lenis }: MotionContext): void {
  const skews = $$('.h2x').map((h) =>
    gsap.quickTo(h, 'skewX', { duration: SKEW_S, ease: 'power3.out' }),
  );
  const clampSkew = gsap.utils.clamp(-SKEW_MAX_DEG, SKEW_MAX_DEG);
  lenis.on('scroll', ({ velocity }) => {
    const skew = clampSkew(velocity * SKEW_PER_VELOCITY);
    for (const setSkew of skews) setSkew(skew);
  });
}
