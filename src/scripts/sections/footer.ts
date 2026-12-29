/* Footer: eject scrolls back to the top, the year stays current, and the logo's letters
   stretch and rise towards the cursor. Source: archive/legacy/script.js 12, 199–203. */
import type { MotionContext } from '../core/context';
import { $$, mustGet } from '../core/dom';

/** Letters further than this from the cursor stay at rest. */
const WM_REACH_PX = 360;
/** Height of a letter right under the cursor; at rest it is 1. */
const WM_STRETCH_NEAR = 1.35;
const WM_FOLLOW_S = 0.25;

function wireWordmark(ctx: MotionContext, footer: HTMLElement, letters: HTMLElement[]): void {
  const follow = { duration: WM_FOLLOW_S, ease: 'power3.out' };
  const toHeight = letters.map((el) => ctx.gsap.quickTo(el, 'scaleY', follow));
  let pointerX = 0;
  let isQueued = false;

  const paint = () => {
    isQueued = false;
    const centres = letters.map((el) => {
      const r = el.getBoundingClientRect();
      return r.left + r.width / 2;
    });
    centres.forEach((centre, i) => {
      const nearness = Math.max(0, 1 - Math.abs(pointerX - centre) / WM_REACH_PX);
      toHeight[i]?.(1 + nearness * (WM_STRETCH_NEAR - 1));
    });
  };

  footer.addEventListener('mousemove', (event) => {
    pointerX = event.clientX;
    if (isQueued) return;
    isQueued = true;
    requestAnimationFrame(paint);
  });
  footer.addEventListener('mouseleave', () => {
    toHeight.forEach((to) => to(1));
  });
}

export function initFooter(ctx: MotionContext): void {
  mustGet('#ej').addEventListener('click', () => ctx.go(0));
  mustGet('#yr').textContent = String(new Date().getFullYear());

  if (ctx.isReducedMotion || !ctx.isFinePointer) return;
  wireWordmark(ctx, mustGet('footer'), $$('#wm span'));
}
