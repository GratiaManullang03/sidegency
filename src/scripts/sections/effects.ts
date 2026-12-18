/* Decorative pointer effects: the cursor spotlight on every .spot host and magnetic .btn.
   Fine pointer and full motion only; both may fail quietly without hurting the page.
   Source: archive/legacy/script.js 217–232. */
import type { MotionContext } from '../core/context';
import { $$ } from '../core/dom';

/** Hosts further than this from the pointer park their light off-screen. */
const SPOT_REACH_PX = 600;
const OFF_SCREEN = '-9999px';
/** How far a button leans towards the pointer, as a share of the pointer's offset. */
const MAGNET_X = 0.18;
const MAGNET_Y = 0.28;

/**
 * Spotlight across every .spot host: the same cursor point, measured from each host, so the
 * light spills over section edges. Re-measured on scroll because the page moves under a
 * still cursor. Shared with the 404 page.
 */
export function wireSpotlight(): void {
  const hosts = $$('.spot');
  const root = document.documentElement;
  let px: number | null = null;
  let py = 0;
  let isQueued = false;

  const paint = () => {
    isQueued = false;
    if (px === null) return;
    const x = px;
    // read every rect first, then write, so layout is measured once per frame
    const rects = hosts.map((host) => host.getBoundingClientRect());
    hosts.forEach((host, i) => {
      const r = rects[i];
      if (!r) return;
      const isFar =
        r.bottom < py - SPOT_REACH_PX ||
        r.top > py + SPOT_REACH_PX ||
        r.right < x - SPOT_REACH_PX ||
        r.left > x + SPOT_REACH_PX;
      host.style.setProperty('--mx', isFar ? OFF_SCREEN : `${x - r.left}px`);
      host.style.setProperty('--my', isFar ? OFF_SCREEN : `${py - r.top}px`);
    });
  };
  const queue = () => {
    if (isQueued) return;
    isQueued = true;
    requestAnimationFrame(paint);
  };

  addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      px = event.clientX;
      py = event.clientY;
      root.classList.remove('spot-off');
      queue();
    },
    { passive: true },
  );
  addEventListener('scroll', queue, { passive: true });
  document.addEventListener('mouseleave', () => root.classList.add('spot-off'));
  document.addEventListener('mouseenter', () => root.classList.remove('spot-off'));
}

/** Uses the independent `translate` property so the .btn press transform still works. */
function wireMagnets(): void {
  for (const button of $$('.btn')) {
    button.addEventListener('pointermove', (event) => {
      const r = button.getBoundingClientRect();
      const dx = (event.clientX - r.left - r.width / 2) * MAGNET_X;
      const dy = (event.clientY - r.top - r.height / 2) * MAGNET_Y;
      button.style.translate = `${dx}px ${dy}px`;
    });
    button.addEventListener('pointerleave', () => {
      button.style.translate = '';
    });
  }
}

export function initEffects(ctx: MotionContext): void {
  if (!ctx.isFinePointer || ctx.isReducedMotion) return;
  wireSpotlight();
  wireMagnets();
}
