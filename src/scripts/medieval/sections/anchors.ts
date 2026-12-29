// In-page links: smooth scroll, then focus moves to the target.
import { $, mustGet } from '../../core/dom';
import type { MedievalContext } from '../core/context';

/** Room above the letter's heading for the header. */
const LETTER_OFFSET_PX = 104;
/** Lets the pinned sections take their final height before a link from outside is followed. */
const AFTER_LOAD_MS = 200;

export function initAnchors(ctx: MedievalContext, onNavigate: () => void): void {
  const letterTitle = mustGet('.contact h2');

  const positionOf = (target: HTMLElement): number => {
    if (target.id === 'home') return 0;
    // the letter sits a little way into its scene, so links lead to the letter itself
    if (target.id === 'contact' && ctx.motion) {
      return letterTitle.getBoundingClientRect().top + scrollY - LETTER_OFFSET_PX;
    }
    return target.getBoundingClientRect().top + scrollY;
  };

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || link.hash.length < 2) return;
    const target = $(link.hash);
    if (!target) return;
    event.preventDefault();
    onNavigate();
    ctx.go(positionOf(target));
    history.replaceState(null, '', link.hash);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  const { hash } = location;
  // only plain ids: a hash can hold anything, and not all of it is a valid selector
  if (!/^#[a-z]+$/.test(hash)) return;
  const target = $(hash);
  if (!target) return;
  addEventListener('load', () => setTimeout(() => ctx.go(positionOf(target)), AFTER_LOAD_MS));
}
