// Entry of the medieval error pages: the language, and a torch that follows the pointer or finger.
// No GSAP, Lenis or WebGL: the landing page loads those.
import { mustGet } from '../core/dom';
import { keepAddress } from '../core/style-link';
import { createLanguage, preferredLang } from './core/language';
import { initLanguageSwitch } from './sections/language-switch';

function initTorch(): void {
  const dark = mustGet('.dark');
  let x = 0;
  let y = 0;
  let isQueued = false;
  // one write per frame
  const paint = () => {
    isQueued = false;
    const { left, top } = dark.getBoundingClientRect();
    dark.style.setProperty('--x', `${x - left}px`);
    dark.style.setProperty('--y', `${y - top}px`);
  };
  const follow = ({ clientX, clientY }: PointerEvent) => {
    x = clientX;
    y = clientY;
    if (isQueued) return;
    isQueued = true;
    requestAnimationFrame(paint);
  };
  addEventListener('pointermove', follow, { passive: true });
  addEventListener('pointerdown', follow, { passive: true });
}

const language = createLanguage();
language.set(preferredLang());
initLanguageSwitch({ language });
initTorch();
keepAddress('cassette');
