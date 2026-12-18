import type { MotionContext } from '../core/context';
import { $$ } from '../core/dom';
import { drop } from '../core/motion';

const NUDGE_PX = 14;
const NUDGE_S = 0.3;
const NUDGE_STAGGER_S = 0.04;
const NUDGE_EASE = 'back.out(3)';

/** Mixtape cards highlight their tracks on hover, focus or tap, and drop in on scroll. */
export function initMixtapes(ctx: MotionContext): void {
  for (const card of $$('.mxc')) wireCard(ctx, card);
  drop('.mxc', '.mxg');
}

function wireCard({ gsap, isReducedMotion }: MotionContext, card: HTMLElement): void {
  const included = (card.dataset.t ?? '').split(' ');
  const items = $$('li', card);

  const highlight = () => {
    items.forEach((li, i) => {
      const isIn = included.includes(li.dataset.t ?? '');
      li.classList.toggle('on', isIn);
      li.classList.toggle('off', !isIn);
      if (isReducedMotion || !isIn) return;
      gsap.fromTo(
        li,
        { x: -NUDGE_PX },
        { x: 0, duration: NUDGE_S, delay: i * NUDGE_STAGGER_S, ease: NUDGE_EASE },
      );
    });
  };
  const clear = () => items.forEach((li) => li.classList.remove('on', 'off'));

  card.addEventListener('mouseenter', highlight);
  card.addEventListener('mouseleave', () => {
    if (!card.contains(document.activeElement)) clear();
  });
  card.addEventListener('focusin', highlight);
  card.addEventListener('focusout', (e) => {
    const next = e.relatedTarget;
    if (!(next instanceof Node && card.contains(next))) clear();
  });
  // a tap does not focus a non-control in every mobile browser; focus it so touch matches keyboard
  card.addEventListener('click', () => {
    if (!card.contains(document.activeElement)) card.focus({ preventScroll: true });
  });
}
