import { $$ } from './dom';

const VISIBLE_RATIO = 0.35;

/**
 * Demos wait off-screen (`.wait` pauses their CSS animations), play once when scrolled
 * into view and rest on the finished state. Without IntersectionObserver they just play.
 */
export function playWhenVisible(selector: string): void {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('wait');
        io.unobserve(entry.target);
      }
    },
    { threshold: VISIBLE_RATIO },
  );
  for (const el of $$(selector)) {
    el.classList.add('wait');
    io.observe(el);
  }
}
