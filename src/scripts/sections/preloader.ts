import type { MotionContext } from '../core/context';

// TODO(T2.1): port initPreloader from archive/legacy/script.js
export function initPreloader(ctx: MotionContext, opts: { onReveal: () => void }): void {
  // stub: skip the animation so the page is usable until T2.1 lands
  opts.onReveal();
  ctx.lenis.start();
}
