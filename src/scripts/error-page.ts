/* Entry for the error pages: cursor and spotlight without GSAP or Lenis (the homepage runtime
   needs the full page). Source: archive/legacy/404.js. */
import { MQ } from '../lib/breakpoints';
import { mustGet } from './core/dom';
import { keepAddress } from './core/style-link';
import { CURSOR_OFFSET_PX, wireCursorStates } from './sections/cursor';
import { wireSpotlight } from './sections/effects';

function initErrorPage(): void {
  if (!matchMedia(MQ.fine).matches) return;
  const cursor = mustGet('.cur');
  let x = 0;
  let y = 0;
  let isQueued = false;
  // one write per frame, like the spotlight
  const paint = () => {
    isQueued = false;
    cursor.style.transform = `translate(${x + CURSOR_OFFSET_PX}px, ${y + CURSOR_OFFSET_PX}px)`;
  };
  addEventListener(
    'mousemove',
    (event) => {
      x = event.clientX;
      y = event.clientY;
      if (isQueued) return;
      isQueued = true;
      requestAnimationFrame(paint);
    },
    { passive: true },
  );
  wireCursorStates(cursor);
  if (!matchMedia(MQ.reducedMotion).matches) wireSpotlight();
}

keepAddress('medieval');
initErrorPage();
