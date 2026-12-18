import type { MotionContext } from '../core/context';
import { $$ } from '../core/dom';
import { splitText } from '../core/split-text';

const NAME_WIDE = 125;
const NAME_REST = 112;
const STRETCH_S = 0.35;
const STRETCH_STAGGER_S = 0.03;
const RELAX_S = 0.3;
const RELAX_STAGGER_S = 0.02;

/** Team panels: the chosen side widens, and its name stretches while pointed at or focused. */
export function initTeam(ctx: MotionContext): void {
  const panels = $$('#team .tp2');
  for (const panel of panels) {
    panel.addEventListener('click', () => choose(panels, panel));
    panel.addEventListener('keydown', (e) => {
      if (e.target !== panel || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      choose(panels, panel);
    });
    stretchName(ctx, panel);
  }
}

function choose(panels: HTMLElement[], chosen: HTMLElement): void {
  for (const panel of panels) panel.classList.toggle('big2', panel === chosen);
}

// the name is split even with reduced motion: the .ch spans carry the resting width
function stretchName({ gsap, isReducedMotion }: MotionContext, panel: HTMLElement): void {
  const chars = $$('.nm2', panel).flatMap((name) => splitText(name, 'char'));
  if (isReducedMotion) return;
  const stretch = () =>
    gsap.to(chars, {
      '--w': NAME_WIDE,
      duration: STRETCH_S,
      stagger: STRETCH_STAGGER_S,
      ease: 'back.out(3)',
    });
  const relax = () =>
    gsap.to(chars, { '--w': NAME_REST, duration: RELAX_S, stagger: RELAX_STAGGER_S });
  panel.addEventListener('mouseenter', stretch);
  panel.addEventListener('mouseleave', relax);
  panel.addEventListener('focus', stretch);
  panel.addEventListener('blur', relax);
}
