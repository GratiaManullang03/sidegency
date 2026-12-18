import type { MotionContext } from './context';
import { $$ } from './dom';

/** In-page links scroll through Lenis; without JS they stay plain anchors. */
export function wireAnchors(ctx: MotionContext, opts: { beforeNavigate: () => void }): void {
  for (const link of $$<HTMLAnchorElement>('a[href^="#"]')) {
    link.addEventListener('click', (event) => {
      const href = link.getAttribute('href') ?? '';
      // getElementById, not querySelector: an id that is not a valid selector must not throw
      const target = href.length > 1 ? document.getElementById(href.slice(1)) : null;
      if (!target) return;
      event.preventDefault();
      opts.beforeNavigate();
      ctx.go(target);
    });
  }
}
