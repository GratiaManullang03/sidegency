import type { MotionContext } from '../core/context';
import { M } from '../core/motion';

const PIN_SCROLL_PX = 1600;
const TURN_STEPS = 9;
const BLIND_STEPS = 4;
const BLIND_STAGGER = 0.06;
/** The tape hops up while it turns, then lands with a bounce. */
const HOP_PX = -40;
/** Held at the end so Side B rests before the pin lets go. */
const HOLD_S = 0.3;

/** Flip: blinds cut to Side B while the tape turns over in stop-motion. */
export function initFlip(ctx: MotionContext): void {
  if (ctx.isReducedMotion) return;

  ctx.gsap
    .timeline({
      scrollTrigger: {
        trigger: '#flip',
        start: 'top top',
        end: `+=${PIN_SCROLL_PX}`,
        pin: true,
        scrub: M.scrub,
      },
    })
    .to('#cs', { rotationY: 180, ease: M.cut(TURN_STEPS), duration: 1 }, 0)
    .to('#cs', { y: HOP_PX, ease: 'power2.out', duration: 0.5 }, 0)
    .to('#cs', { y: 0, ease: 'bounce.out', duration: 0.5 }, 0.5)
    .to(
      '#flip .blinds i',
      { scaleY: 1, ease: M.cut(BLIND_STEPS), duration: 0.5, stagger: BLIND_STAGGER },
      0.05,
    )
    .to('#flip .fa h2', { opacity: 0, ease: 'steps(1)', duration: 0.1 }, 0.45)
    .to('#flip .fb', { opacity: 1, ease: 'steps(1)', duration: 0.1 }, 0.6)
    .to({}, { duration: HOLD_S });
}
