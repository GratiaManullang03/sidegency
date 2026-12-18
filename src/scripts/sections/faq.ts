import type { MotionContext } from '../core/context';
import { $$, mustGet } from '../core/dom';
import { drop, M } from '../core/motion';

const TOGGLE_S = 0.3;
const OPEN_STEPS = 5;
const DROP_STAGGER_S = 0.06;

/** FAQ cards drop in; each question opens its answer in hard steps. */
export function initFaq(ctx: MotionContext): void {
  for (const item of $$('#faq .fi')) {
    const button = mustGet<HTMLButtonElement>('button[aria-controls]', item);
    const answer = mustGet('.fa2', item);
    button.addEventListener('click', () => toggle(ctx, item, button, answer));
  }
  drop('#faq .fi', '#faq .fq', { stagger: DROP_STAGGER_S });
}

function toggle(
  { gsap, ScrollTrigger, isReducedMotion }: MotionContext,
  item: HTMLElement,
  button: HTMLButtonElement,
  answer: HTMLElement,
): void {
  const isOpen = item.classList.toggle('open');
  button.setAttribute('aria-expanded', String(isOpen));
  if (isOpen) gsap.set(answer, { visibility: 'visible' });
  // overwrite: a quick second click cancels the running tween (and its onComplete)
  gsap.to(answer, {
    height: isOpen ? 'auto' : 0,
    duration: isReducedMotion ? 0 : TOGGLE_S,
    ease: isOpen ? M.cut(OPEN_STEPS) : 'power4.in',
    overwrite: true,
    onComplete() {
      if (!isOpen) gsap.set(answer, { visibility: 'hidden' });
      // the page got taller or shorter: later pins and triggers must re-measure
      ScrollTrigger.refresh();
    },
  });
}
