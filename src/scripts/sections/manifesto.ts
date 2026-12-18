import type { MotionContext } from '../core/context';
import { $$, mustGet } from '../core/dom';
import { M } from '../core/motion';
import { splitText } from '../core/split-text';
import { PALETTE } from '../../lib/palette';

const SEAL_TURN_DEG = 540;
const GHOST_DRIFT_PCT = -25;
const WORD_STAGGER = 0.1;
const HIGHLIGHT_WIPE_STEPS = 6;
/** Timeline position where the highlighted word flips to dark ink, halfway through the wipe. */
const HIGHLIGHT_INK_AT = 0.5;

/** Manifesto: words cut on one by one, highlights wipe in, seal and ghost move with scroll. */
export function initManifesto(ctx: MotionContext): void {
  const statement = mustGet('#mp');
  // always split: the CSS dims .w spans and shows them again under .nm (reduced motion)
  const words = splitText(statement, 'word');
  if (ctx.isReducedMotion) return;

  const { gsap } = ctx;
  const acrossSection = { trigger: '#man', start: 'top bottom', end: 'bottom top' };

  // the seal is a reel: it only turns while the tape plays (you scroll)
  gsap.to('#man .seal svg', {
    rotate: SEAL_TURN_DEG,
    ease: 'none',
    scrollTrigger: { ...acrossSection, scrub: M.scrub },
  });
  gsap.to(words, {
    opacity: 1,
    stagger: WORD_STAGGER,
    ease: 'steps(1)',
    scrollTrigger: { trigger: statement, start: 'top 78%', end: 'bottom 55%', scrub: true },
  });
  for (const mark of $$('.hl', statement)) {
    gsap
      .timeline({ scrollTrigger: { trigger: mark, start: 'top 70%', end: 'top 50%', scrub: true } })
      .to(mustGet('i', mark), { scaleX: 1, ease: M.cut(HIGHLIGHT_WIPE_STEPS) }, 0)
      .to(mark, { color: PALETTE.aBg, ease: 'steps(1)' }, HIGHLIGHT_INK_AT);
  }
  gsap.to('#man .ghost', {
    xPercent: GHOST_DRIFT_PCT,
    ease: 'none',
    scrollTrigger: { ...acrossSection, scrub: true },
  });
}
