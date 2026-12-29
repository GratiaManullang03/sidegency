/* Preloader: the counter ticks 000–100 like a tape counter, the card snaps shut and the two
   halves split open onto the hero. Scrolling stays locked (Lenis starts stopped) until the
   tape is in. Source: archive/legacy/script.js 85–91. */
import { padCounter } from '../../lib/format';
import type { MotionContext } from '../core/context';
import { mustGet } from '../core/dom';
import { M } from '../core/motion';

const PRELOAD_S = 1.1;
const COUNTER_STEPS = 20;
const COUNTER_END = 100;
const CARD_S = 0.3;
const CARD_TILT_DEG = -12;
const PANEL_S = 0.55;
/** The panels start moving just before the card has fully vanished. */
const PANEL_OVERLAP_S = 0.05;

interface PreloaderOptions {
  /** The panels start to part. */
  onReveal: () => void;
  /** The page is open, scrollable and measured. */
  onOpen: () => void;
}

export function initPreloader(ctx: MotionContext, opts: PreloaderOptions): void {
  const pre = mustGet('#pre');
  const finish = () => {
    pre.style.display = 'none';
    ctx.lenis.start();
    ctx.ScrollTrigger.refresh();
    opts.onOpen();
  };

  if (ctx.isReducedMotion) {
    opts.onReveal();
    finish();
    return;
  }

  const counter = mustGet('#pn', pre);
  const open = () => {
    // the hero intro plays behind the panels, so it is already moving when they part
    opts.onReveal();
    ctx.gsap
      .timeline({ onComplete: finish })
      .to(mustGet('.pc', pre), {
        scale: 0,
        rotate: CARD_TILT_DEG,
        duration: CARD_S,
        ease: 'back.in(2)',
      })
      .to(
        mustGet('.pa', pre),
        { yPercent: -100, duration: PANEL_S, ease: 'expo.inOut' },
        `-=${PANEL_OVERLAP_S}`,
      )
      .to(mustGet('.pb', pre), { yPercent: 100, duration: PANEL_S, ease: 'expo.inOut' }, '<');
  };

  const tape = { position: 0 };
  ctx.gsap.to(tape, {
    position: COUNTER_END,
    duration: PRELOAD_S,
    ease: M.cut(COUNTER_STEPS),
    onUpdate: () => {
      counter.textContent = padCounter(tape.position);
    },
    onComplete: open,
  });
}
