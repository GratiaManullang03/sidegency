/* Footer: eject scrolls back to the top, the year stays current, and the wordmark letters
   stretch and rise towards the cursor. Source: archive/legacy/script.js 12, 199–203. */
import type { MotionContext } from '../core/context';
import { mustGet } from '../core/dom';
import { splitText } from '../core/split-text';

/** Letters further than this from the cursor stay at rest. */
const WM_REACH_PX = 360;
/** `--w` (Archivo width axis) at a letter right under the cursor and at rest. */
const WM_WIDTH_NEAR = 125;
const WM_WIDTH_FAR = 62;
const WM_WIDTH_REST = 112;
const WM_LIFT_PCT = 8;
const WM_FOLLOW_S = 0.25;

function wireWordmark(ctx: MotionContext, footer: HTMLElement, letters: HTMLElement[]): void {
  const follow = { duration: WM_FOLLOW_S, ease: 'power3.out' };
  const toWidth = letters.map((el) => ctx.gsap.quickTo(el, '--w', follow));
  const toLift = letters.map((el) => ctx.gsap.quickTo(el, 'yPercent', follow));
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
      toWidth[i]?.(WM_WIDTH_FAR + nearness * (WM_WIDTH_NEAR - WM_WIDTH_FAR));
      toLift[i]?.(-nearness * WM_LIFT_PCT);
    });
  };

  footer.addEventListener('mousemove', (event) => {
    pointerX = event.clientX;
    if (isQueued) return;
    isQueued = true;
    requestAnimationFrame(paint);
  });
  footer.addEventListener('mouseleave', () => {
    toWidth.forEach((to) => to(WM_WIDTH_REST));
    toLift.forEach((to) => to(0));
  });
}

export function initFooter(ctx: MotionContext): void {
  mustGet('#ej').addEventListener('click', () => ctx.go(0));
  mustGet('#yr').textContent = String(new Date().getFullYear());

  const wordmark = mustGet('#wm');
  // always split: the accent on the G is styled per letter
  const letters = splitText(wordmark, 'char');
  if (ctx.isReducedMotion || !ctx.isFinePointer) return;
  wireWordmark(ctx, mustGet('footer'), letters);
}
