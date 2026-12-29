import type { MotionContext } from '../core/context';
import { $$, mustGet } from '../core/dom';
import { drop, M } from '../core/motion';
import { playWhenVisible } from '../core/reveal';
import { MQ } from '../../lib/breakpoints';

const PIN_SCROLL_PX = 2000;
const CARD_RISE_PCT = 115;
const CARD_TILT_DEG = 7;
const CARD_SHADOW_PX = 10;
const PUSHED_SCALE = 0.93;
const PUSHED_LIFT_PCT = -4;
const PUSHED_TILT_DEG = 2;
/** When the card underneath starts to give way, relative to the new card's landing. */
const PUSH_DELAY = 0.4;
const PUSH_S = 0.6;
/** Held at the end so the last card rests before the pin lets go. */
const HOLD_S = 0.3;

/** Tracks A: cards drop onto the stack, the one below gets pushed down. */
export function initTracksA(ctx: MotionContext): void {
  playWhenVisible('.tk .mock');

  const mm = ctx.gsap.matchMedia();
  mm.add(`${MQ.pinnable} and (prefers-reduced-motion: no-preference)`, () => pinStack(ctx));
  mm.add(MQ.unpinnable, () => drop('#stA .tk', '#stA'));
}

function pinStack({ gsap }: MotionContext): () => void {
  const section = mustGet('#tA');
  const cards = $$('#stA .tk');
  section.classList.add('pinned');

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: `+=${PIN_SCROLL_PX}`,
      pin: true,
      scrub: M.scrub,
    },
  });
  cards.forEach((card, i) => {
    const below = cards[i - 1];
    if (!below) return;
    const isOdd = i % 2 === 1;
    tl.fromTo(
      card,
      { yPercent: CARD_RISE_PCT, rotate: isOdd ? CARD_TILT_DEG : -CARD_TILT_DEG, '--o': '0px' },
      { yPercent: 0, rotate: 0, '--o': `${CARD_SHADOW_PX}px`, ease: 'back.out(1.6)', duration: 1 },
      i,
    ).to(
      below,
      {
        scale: PUSHED_SCALE,
        yPercent: PUSHED_LIFT_PCT,
        rotate: isOdd ? -PUSHED_TILT_DEG : PUSHED_TILT_DEG,
        ease: 'power2.in',
        duration: PUSH_S,
      },
      i + PUSH_DELAY,
    );
  });
  tl.to({}, { duration: HOLD_S });

  return () => section.classList.remove('pinned');
}
