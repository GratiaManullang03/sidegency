import type { MotionContext } from '../core/context';
import { $$ } from '../core/dom';
import { M, once } from '../core/motion';

const PRINT_STEPS = 6;
const PRINT_S = 0.6;
const PRINT_STAGGER_S = 0.15;
/** Wipe edges stay this far outside the poster so its hard shadow is never cut off. */
const PRINT_BLEED_PX = 30;

const TILT_X_DEG = 7;
const TILT_Y_DEG = 9;
const TILT_S = 0.2;

/** Case-study posters print on in hard steps, then tilt towards a fine pointer. */
export function initWork(ctx: MotionContext): void {
  const posters = $$('#work .pos');
  if (ctx.isReducedMotion) return;
  printOn(ctx, posters);
  if (ctx.isFinePointer) for (const poster of posters) tiltWithPointer(ctx, poster);
}

function printOn({ gsap }: MotionContext, posters: HTMLElement[]): void {
  const bleed = `-${PRINT_BLEED_PX}px`;
  gsap.fromTo(
    posters,
    { clipPath: `inset(100% ${bleed} ${bleed} ${bleed})` },
    {
      clipPath: `inset(${bleed} ${bleed} ${bleed} ${bleed})`,
      ease: M.cut(PRINT_STEPS),
      duration: PRINT_S,
      stagger: PRINT_STAGGER_S,
      scrollTrigger: once('#work .wall'),
      onComplete() {
        gsap.set(posters, { clearProps: 'clipPath' });
      },
    },
  );
}

// 3D tilt: read the poster's box once per frame, then ease two CSS variables. GSAP's own
// rotationX/Y would fold the poster's `rotate` and the hover lift's `translate` into its
// transform and pin them inline as `none`, so the tilt writes only these variables.
function tiltWithPointer({ gsap }: MotionContext, poster: HTMLElement): void {
  const toX = gsap.quickTo(poster, '--tilt-x', { duration: TILT_S, ease: 'power1.out' });
  const toY = gsap.quickTo(poster, '--tilt-y', { duration: TILT_S, ease: 'power1.out' });
  let frame = 0;
  let pointer = { x: 0, y: 0 };

  const tilt = () => {
    frame = 0;
    const r = poster.getBoundingClientRect();
    toX(-((pointer.y - r.top) / r.height - 0.5) * TILT_X_DEG);
    toY(((pointer.x - r.left) / r.width - 0.5) * TILT_Y_DEG);
  };

  poster.addEventListener('pointermove', (e) => {
    pointer = { x: e.clientX, y: e.clientY };
    if (!frame) frame = requestAnimationFrame(tilt);
  });
  poster.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    toX(0);
    toY(0);
  });
}
