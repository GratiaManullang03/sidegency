import type { MotionContext } from '../core/context';
import { $$, mustGet } from '../core/dom';
import { drop, M } from '../core/motion';
import { playWhenVisible } from '../core/reveal';
import { formatRupiah } from '../../lib/format';

const FIRST_HIT_S = 0.3;
const HIT_GAP_S = 0.7;
const COUNT_S = 0.5;
const COUNT_STEPS = 10;

/** Side B cards drop in; the B1 mock plays when seen; B2 creators light up as commission counts. */
export function initTracksB(ctx: MotionContext): void {
  playWhenVisible('.prc');
  if (ctx.isReducedMotion) return;
  drop('#bt .pan', '#bt .grid');
  countCommission(ctx);
}

// The markup holds the final amount (readable without JS); start from zero and count up to it.
function countCommission({ gsap, ScrollTrigger }: MotionContext): void {
  const counter = mustGet('#cm');
  const creators = $$('#cr .crd');
  const total = Number(counter.dataset.amount);
  if (!Number.isFinite(total)) throw new Error('#cm needs a numeric data-amount');

  const amount = { v: 0 };
  const show = () => {
    counter.textContent = formatRupiah(amount.v);
  };
  show();

  const tl = gsap.timeline({ paused: true });
  tl.call(() => creators.forEach((c) => c.classList.remove('hit')), undefined, 0);
  tl.set(amount, { v: 0, onComplete: show }, 0);
  creators.forEach((creator, i) => {
    const at = FIRST_HIT_S + i * HIT_GAP_S;
    tl.call(() => creator.classList.add('hit'), undefined, at);
    tl.to(
      amount,
      {
        v: Math.round((total * (i + 1)) / creators.length),
        duration: COUNT_S,
        ease: M.cut(COUNT_STEPS),
        onUpdate: show,
      },
      at,
    );
  });
  ScrollTrigger.create({ trigger: '#cr', start: 'top 85%', once: true, onEnter: () => tl.play() });
}
