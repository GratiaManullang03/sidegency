// Tape strips: fill each marquee wide enough to loop, then run it at the speed you scroll.
// Source: archive/legacy/script.js 20 and 81–84 (the loop half; heading skew is core/headings.ts).
import type { MotionContext } from '../core/context';
import { $$ } from '../core/dom';

/** The tape is 110% wide and tilted, so half the marquee must cover a bit more than that. */
const FILL_RATIO = 1.25;
/** Each pass doubles the copies; six passes is 64× the markup, plenty for 2560 px. */
const MAX_DOUBLINGS = 6;
const LOOP_S = 24;
/** A reversed tween stops at its beginning, so the tapes start this many rounds after it. */
const LOOPS_BEFORE_START = 1000;
// velocity → playback speed: rest speed 1, up to 8× when scrolling hard
const VELOCITY_PER_SPEED = 3;
const MAX_EXTRA_SPEED = 7;
const SPEED_EASE_S = 0.3;

// repeat the words until half the strip is wider than the tilted tape, so the -50% loop never
// shows an empty end
function fillStrip(marquee: HTMLElement): void {
  const need = (marquee.parentElement?.offsetWidth ?? 0) * FILL_RATIO;
  for (let i = 0; i < MAX_DOUBLINGS && marquee.scrollWidth / 2 < need; i++) {
    for (const copy of [...marquee.children]) marquee.append(copy.cloneNode(true));
  }
}

export function initTapes({ gsap, lenis, isReducedMotion }: MotionContext): void {
  for (const marquee of $$('.tape .mq')) fillStrip(marquee);
  if (isReducedMotion) return;

  // the two tapes cross, so they run in opposite directions
  const loop = (selector: string, from: number, to: number) =>
    gsap
      .fromTo(
        selector,
        { xPercent: from },
        { xPercent: to, ease: 'none', duration: LOOP_S, repeat: -1 },
      )
      .totalTime(LOOP_S * LOOPS_BEFORE_START);
  const loops = [loop('.tape.t1 .mq', 0, -50), loop('.tape.t2 .mq', -50, 0)];

  // scrolling back up reverses the tapes, and they keep that direction once you stop
  let direction = 1;
  lenis.on('scroll', ({ velocity }) => {
    if (velocity) direction = velocity > 0 ? 1 : -1;
    const extra = Math.min(Math.abs(velocity) / VELOCITY_PER_SPEED, MAX_EXTRA_SPEED);
    for (const l of loops) {
      gsap.to(l, { timeScale: (1 + extra) * direction, duration: SPEED_EASE_S, overwrite: true });
    }
  });
}
