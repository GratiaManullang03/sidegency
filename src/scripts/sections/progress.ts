/* Scroll progress: the accent bar along the top (#sp) and the `TAPE 000` counter (#cn).
   Source: archive/legacy/script.js 101 (counter) and 214–216 (bar). */
import { padCounter } from '../../lib/format';
import type { MotionContext } from '../core/context';
import { mustGet } from '../core/dom';

const PERCENT = 100;

/** Bar width follows the real scroll position, batched to one write per frame. */
function wireBar(bar: HTMLElement): void {
  let isQueued = false;
  const paint = () => {
    isQueued = false;
    const scrollable = document.documentElement.scrollHeight - innerHeight;
    const progress = scrollable > 0 ? Math.min(1, scrollY / scrollable) : 0;
    bar.style.transform = `scaleX(${progress})`;
  };
  addEventListener(
    'scroll',
    () => {
      if (isQueued) return;
      isQueued = true;
      requestAnimationFrame(paint);
    },
    { passive: true },
  );
  paint();
}

export function initProgress(ctx: MotionContext): void {
  wireBar(mustGet('#sp'));
  const counter = mustGet('#cn');
  ctx.ScrollTrigger.create({
    trigger: document.body,
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      counter.textContent = padCounter(self.progress * PERCENT);
    },
  });
}
