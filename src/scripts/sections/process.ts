import type { MotionContext } from '../core/context';
import { $$, mustGet } from '../core/dom';
import { drop, M } from '../core/motion';
import { MQ } from '../../lib/breakpoints';
import { padCounter } from '../../lib/format';

/** Extra travel so the last card clears the right edge before the pin lets go. */
const TRACK_END_PAD_PX = 60;
/** `#tp` has stroke-dasharray 1000, so this offset hides the whole line. */
const LINE_DASH = 1000;
const CARD_FALL_PX = 140;
const CARD_SHADOW_PX = 8;
const CARD_STEPS = 5;
const COUNT_S = 0.4;
const COUNT_DIGITS = 2;

const PINNED = `${MQ.pinnable} and (prefers-reduced-motion: no-preference)`;
const COMPACT = `${MQ.unpinnable}, ${MQ.reducedMotion}`;

/** Process: pinned horizontal track on desktop, a plain vertical stack elsewhere. */
export function initProcess(ctx: MotionContext): void {
  const mm = ctx.gsap.matchMedia();
  mm.add(PINNED, () => pinTrack(ctx));
  mm.add(COMPACT, () => {
    document.body.classList.add('mob');
    drop('.st', '#trk');
    return () => document.body.classList.remove('mob');
  });
}

// horizontal track: the line draws, cards drop as they come in, step numbers count up
function pinTrack({ gsap }: MotionContext): void {
  const track = mustGet('#trk');
  const distance = () => track.scrollWidth - innerWidth + TRACK_END_PAD_PX;
  const pinRange = () => `+=${distance()}`;

  const slide = gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: '#proc',
      start: 'top top',
      end: pinRange,
      pin: true,
      scrub: M.scrub,
      invalidateOnRefresh: true,
    },
  });

  gsap.fromTo(
    '#tp',
    { strokeDashoffset: LINE_DASH },
    {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: { trigger: '#proc', start: 'top top', end: pinRange, scrub: M.scrub },
    },
  );

  // the first card is already on screen when the pin starts, so only the rest drop
  for (const card of $$('.st').slice(1)) {
    gsap.fromTo(
      card,
      { y: -CARD_FALL_PX, '--o': '0px' },
      {
        y: 0,
        '--o': `${CARD_SHADOW_PX}px`,
        ease: M.cut(CARD_STEPS),
        scrollTrigger: {
          trigger: card,
          containerAnimation: slide,
          start: 'left 100%',
          end: 'left 72%',
          scrub: true,
        },
      },
    );
  }

  for (const num of $$('.st .n')) {
    const target = Number(num.dataset.n);
    const count = { v: 0 };
    gsap.to(count, {
      v: target,
      duration: COUNT_S,
      ease: M.cut(target),
      scrollTrigger: {
        trigger: num,
        containerAnimation: slide,
        start: 'left 85%',
        toggleActions: 'play none none none',
      },
      onUpdate: () => {
        num.textContent = padCounter(Math.max(1, Math.ceil(count.v)), COUNT_DIGITS);
      },
    });
  }
}
