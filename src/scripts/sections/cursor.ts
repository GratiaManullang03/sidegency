/* Custom cursor: a square that trails the pointer, shrinks while pressed and spells out what
   the target under it does. Fine pointers only; touch keeps the native behaviour.
   Source: archive/legacy/script.js 73–79. */
import { CURSOR_LABELS } from '../../data/shell';
import type { MotionContext } from '../core/context';
import { mustGet } from '../core/dom';

/** The cursor sits just below-right of the pointer so it never hides what is clicked. */
export const CURSOR_OFFSET_PX = 12;
const FOLLOW_S = 0.12;

const LABEL_TARGETS = [
  ['.btn, nav a, .ab button, .burger, .fi button, .tlink', CURSOR_LABELS.play],
  ['.stk', CURSOR_LABELS.drag],
  ['.knob', CURSOR_LABELS.seam],
  ['.pos, .mxc', CURSOR_LABELS.view],
  ['.tp2', CURSOR_LABELS.flip],
] as const;

const ANY_TARGET = LABEL_TARGETS.map(([selector]) => selector).join(', ');

/** Label for the innermost labelled element under `target`, or '' for none. */
function labelFor(target: EventTarget | null): string {
  if (!(target instanceof Element)) return '';
  const host = target.closest(ANY_TARGET);
  if (!host) return '';
  return LABEL_TARGETS.find(([selector]) => host.matches(selector))?.[1] ?? '';
}

/**
 * Labels and the pressed state, shared with the 404 page (which moves the cursor without
 * GSAP). Delegated from the document, so targets added later are labelled too.
 */
export function wireCursorStates(cursor: HTMLElement): void {
  // parked at the top-left corner until the pointer first moves, where it would sit on the logo
  addEventListener('mousemove', () => cursor.classList.add('on'), { once: true });
  document.addEventListener('mouseover', (event) => {
    const label = labelFor(event.target);
    if (cursor.textContent === label) return;
    cursor.textContent = label;
    cursor.classList.toggle('l', label !== '');
  });
  addEventListener('mousedown', () => cursor.classList.add('dn'));
  addEventListener('mouseup', () => cursor.classList.remove('dn'));
}

export function initCursor(ctx: MotionContext): void {
  if (!ctx.isFinePointer) return;
  const cursor = mustGet('.cur');
  const follow = { duration: ctx.isReducedMotion ? 0 : FOLLOW_S, ease: 'power3.out' };
  const toX = ctx.gsap.quickTo(cursor, 'x', follow);
  const toY = ctx.gsap.quickTo(cursor, 'y', follow);
  addEventListener('mousemove', (event) => {
    toX(event.clientX + CURSOR_OFFSET_PX);
    toY(event.clientY + CURSOR_OFFSET_PX);
  });
  wireCursorStates(cursor);
}
