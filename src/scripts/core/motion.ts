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

/**
 * A timeline that owns the ScrollTrigger. A trigger attached to a plain tween measures the page as
 * soon as it is created, right after the tween wrote its start state, so every preset forced its
 * own layout during boot. A timeline's trigger measures on the next tick, after all start states
 * are written: one layout for the whole page instead of one per heading or card group.
 */
function onceTimeline(trigger: gsap.DOMTarget, start?: string): gsap.core.Timeline {
  return gsap.timeline({ scrollTrigger: once(trigger, start) });
}

/**
 * A staggered fromTo renders its start state target by target, each read right after the previous
 * write. One `set` reads every target first and then writes them all; the stagger then starts from
 * that state without rendering it again.
 */
function staggerFromTo(
  tl: gsap.core.Timeline,
  targets: gsap.TweenTarget,
  from: gsap.TweenVars,
  to: gsap.TweenVars,
): void {
  gsap.set(targets, from);
  tl.fromTo(targets, from, { ...to, immediateRender: false });
}

/** DROP: cards fall in tilted and their hard shadow lands with them. */
export function drop(
  targets: gsap.DOMTarget,
  trigger?: gsap.DOMTarget,
  vars: gsap.TweenVars = {},
): void {
  if (isReducedMotion()) return;
  staggerFromTo(
    onceTimeline(trigger ?? targets),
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
  onceTimeline(trigger ?? targets).from(targets, {
    clipPath: 'inset(0 100% 0 0)',
    ease: M.cut(CUT_STEPS),
    duration: CUT_S,
    stagger: CUT_STAGGER_S,
  });
}

/**
 * KINETIC: split `el` into letters that rise from below the line and stretch wide.
 * Always splits (the CSS expects the spans); only the animation is skipped for reduced motion.
 */
export function kin(el: HTMLElement, trigger?: gsap.DOMTarget, start = 'top 85%'): HTMLElement[] {
  const chars = splitText(el, 'char');
  if (isReducedMotion()) return chars;
  staggerFromTo(
    onceTimeline(trigger ?? el, start),
    chars,
    { yPercent: KIN_RISE_PCT, '--w': KIN_WIDTH_FROM },
    {
      yPercent: 0,
      '--w': KIN_WIDTH_TO,
      duration: KIN_S,
      ease: M.snap,
      stagger: KIN_STAGGER_S,
    },
  );
  return chars;
}
