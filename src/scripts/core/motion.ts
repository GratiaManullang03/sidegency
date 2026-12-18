/* Motion language: hard, physical, stop-motion. No soft fades on their own.
   - SNAP: things arrive fast and stop dead (expo.out, about 0.5s).
   - DROP: cards fall onto the page and their hard shadow "lands" (shadow grows 0 to 8px).
   - CUT: labels and posters appear in stepped wipes, like a tape counter.
   - KINETIC TYPE: headings rise letter by letter and stretch from narrow to wide.
   - Loops (mocks, reels, stamps) run in steps(), so the page ticks like a machine. */
import { gsap } from 'gsap';
import { isReducedMotion } from './env';
import { splitText } from './split-text';

/** Scales travel distances: 1 = default, 0.6 = calmer, 1.4 = wilder. */
export const INT = 1;

export const M = {
  snap: 'expo.out',
  drop: 'back.out(2.4)',
  cut: (n: number) => `steps(${n})`,
  dur: 0.55,
  scrub: 0.4,
} as const;

const CUT_STEPS = 5;
const CUT_S = 0.4;
const CUT_STAGGER_S = 0.08;

const DROP_FALL_PX = 90;
const DROP_TILT_DEG = 5;
const DROP_SHADOW_PX = 8;
const DROP_S = 0.6;
const DROP_STAGGER_S = 0.12;

const KIN_RISE_PCT = 110;
const KIN_WIDTH_FROM = 62;
const KIN_WIDTH_TO = 112;
const KIN_S = 0.7;
const KIN_STAGGER_S = 0.025;

export function once(trigger: gsap.DOMTarget, start = 'top 82%'): ScrollTrigger.Vars {
  return { trigger, start, once: true };
}

/** DROP: cards fall in tilted and their hard shadow lands with them. */
export function drop(
  targets: gsap.DOMTarget,
  trigger?: gsap.DOMTarget,
  vars: gsap.TweenVars = {},
): void {
  if (isReducedMotion()) return;
  gsap.fromTo(
    targets,
    {
      y: -DROP_FALL_PX * INT,
      rotate: (i: number) => (i % 2 ? DROP_TILT_DEG : -DROP_TILT_DEG),
      opacity: 0,
      '--o': '0px',
    },
    {
      y: 0,
      rotate: 0,
      opacity: 1,
      '--o': `${DROP_SHADOW_PX}px`,
      duration: DROP_S,
      ease: M.drop,
      stagger: DROP_STAGGER_S,
      ...vars,
      scrollTrigger: once(trigger ?? targets),
      onComplete() {
        // hand the shadow and transform back to CSS so hover/press states work again
        for (const el of gsap.utils.toArray<HTMLElement>(targets)) {
          el.style.removeProperty('--o');
          gsap.set(el, { clearProps: 'transform' });
        }
      },
    },
  );
}

/** CUT: a stepped left-to-right wipe, like a tape counter. */
export function cut(targets: gsap.DOMTarget, trigger?: gsap.DOMTarget): void {
  if (isReducedMotion()) return;
  gsap.from(targets, {
    clipPath: 'inset(0 100% 0 0)',
    ease: M.cut(CUT_STEPS),
    duration: CUT_S,
    stagger: CUT_STAGGER_S,
    scrollTrigger: once(trigger ?? targets),
  });
}

/**
 * KINETIC: split `el` into letters that rise from below the line and stretch wide.
 * Always splits (the CSS expects the spans); only the animation is skipped for reduced motion.
 */
export function kin(el: HTMLElement, trigger?: gsap.DOMTarget, start = 'top 85%'): HTMLElement[] {
  const chars = splitText(el, 'char');
  if (isReducedMotion()) return chars;
  gsap.fromTo(
    chars,
    { yPercent: KIN_RISE_PCT, '--w': KIN_WIDTH_FROM },
    {
      yPercent: 0,
      '--w': KIN_WIDTH_TO,
      duration: KIN_S,
      ease: M.snap,
      stagger: KIN_STAGGER_S,
      scrollTrigger: once(trigger ?? el, start),
    },
  );
  return chars;
}
