// Hero: the seam between Side A and Side B, its intro, kinetic letters, stickers and scroll-out.
// Source: archive/legacy/script.js 21–23 (setSeam) and 102–140.
import type { MotionContext } from '../core/context';
import { $$, mustGet } from '../core/dom';
import { INT, M } from '../core/motion';
import { splitText } from '../core/split-text';
import { PALETTE } from '../../lib/palette';
import {
  SEAM_KEY_STEP_PCT,
  SEAM_MAX_PCT,
  SEAM_MIN_PCT,
  clampSeam,
  seamValueText,
} from '../../lib/seam';

// The seam is a dragged object, not an entrance, so it eases out hard instead of using SNAP.
const SEAM_EASE = 'power4.out';
const SEAM_MOVE_S = 0.45;
const SEAM_FOLLOW_S = 0.35;
const SEAM_RETURN_S = 0.5;
const SEAM_KEY_S = 0.25;

// demo: sweep the seam once so people see both sides, then settle at rest
const DEMO_DELAY_S = 1.6;
const DEMO_HOLD_S = 0.5;
const DEMO_EASE = 'power4.inOut';
const DEMO_STEPS = [
  { pct: 80, duration: 0.6 },
  { pct: 22, duration: 0.7 },
] as const;
const DEMO_SETTLE_S = 0.5;

const INTRO_DELAY_S = 0.25;
const INTRO_RISE_PCT = 115;
const INTRO_CHAR_STAGGER_S = 0.03;
const STICKER_POP = 'back.out(3)';

// kinetic type: letters near the cursor stretch wide, far ones squeeze
const KIN_REACH_PX = 420;
const KIN_NEAR_WDTH = 125;
const KIN_FAR_WDTH = 96;
const KIN_REST_WDTH = 112;
const KIN_S = 0.3;

const STICKER_LIFT_SCALE = 1.08;
const STICKER_LIFT_SHADOW_PX = 10;
const STICKER_REST_SHADOW_PX = 5;

const SCROLL_SPLIT_VH = 0.14;
const STICKER_RISE_PX = 160;
const STICKER_TILT_DEG = 20;

interface Seam {
  readonly value: number;
  /** Jump straight to `pct` (drag). */
  set(pct: number): void;
  /** Glide to `pct`, cancelling the demo sweep. */
  move(pct: number, duration?: number): void;
  playDemo(): void;
  stopDemo(): void;
}

export function initHero(ctx: MotionContext): { playIntro(): void } {
  const hero = mustGet('#hero');
  const knob = mustGet<HTMLButtonElement>('#knob');
  const seam = createSeam(ctx, hero, knob);
  const chars = $$('.hx-word .ln', hero).flatMap((line) => splitText(line, 'char'));

  wireKnob(knob, seam);
  makeStickersDraggable(ctx, hero);
  if (ctx.isFinePointer && !ctx.isReducedMotion) {
    followMouse(hero, knob, seam);
    stretchLettersNearCursor(ctx, hero, chars);
  }
  if (!ctx.isReducedMotion) splitOnScroll(ctx, hero);

  return { playIntro: () => playIntro(ctx, hero, chars, seam) };
}

function createSeam(
  { gsap, isReducedMotion }: MotionContext,
  hero: HTMLElement,
  knob: HTMLElement,
): Seam {
  // the strip under the hero carries the seam on behind its tapes
  const tapes = mustGet('.tapes:not(.tapes-end)');
  // the markup holds the resting value, so the no-JS page and the script agree on it
  const rest = Number(knob.getAttribute('aria-valuenow'));
  const state = { v: rest };
  let value = rest;
  let demo: gsap.core.Timeline | null = null;

  const set = (pct: number) => {
    value = clampSeam(pct);
    hero.style.setProperty('--x', `${value}%`);
    tapes.style.setProperty('--x', `${value}%`);
    tapes.style.setProperty('--xn', String(value));
    knob.setAttribute('aria-valuenow', String(Math.round(value)));
    knob.setAttribute('aria-valuetext', seamValueText(value));
  };
  const apply = () => set(state.v);
  const stopDemo = () => {
    demo?.kill();
    demo = null;
  };

  return {
    get value() {
      return value;
    },
    set(pct) {
      stopDemo();
      gsap.killTweensOf(state);
      state.v = pct;
      apply();
    },
    move(pct, duration = SEAM_MOVE_S) {
      stopDemo();
      gsap.to(state, {
        v: clampSeam(pct),
        duration: isReducedMotion ? 0 : duration,
        ease: SEAM_EASE,
        overwrite: true,
        onUpdate: apply,
      });
    },
    playDemo() {
      const tl = gsap.timeline({ delay: DEMO_DELAY_S });
      DEMO_STEPS.forEach(({ pct, duration }, i) =>
        tl.to(
          state,
          { v: pct, duration, ease: DEMO_EASE, onUpdate: apply },
          i ? `+=${DEMO_HOLD_S}` : 0,
        ),
      );
      tl.to(
        state,
        { v: rest, duration: DEMO_SETTLE_S, ease: SEAM_EASE, onUpdate: apply },
        `+=${DEMO_HOLD_S}`,
      );
      demo = tl;
    },
    stopDemo,
  };
}

// knob: drag on touch and mouse, arrow keys, Home and End for keyboard
function wireKnob(knob: HTMLButtonElement, seam: Seam): void {
  let isDragging = false;
  const toPct = (clientX: number) => (clientX / innerWidth) * 100;

  knob.addEventListener('pointerdown', (e) => {
    isDragging = true;
    knob.classList.add('drag');
    knob.setPointerCapture(e.pointerId);
    seam.stopDemo();
  });
  knob.addEventListener('pointermove', (e) => {
    if (isDragging) seam.set(toPct(e.clientX));
  });
  const release = () => {
    isDragging = false;
    knob.classList.remove('drag');
  };
  knob.addEventListener('pointerup', release);
  knob.addEventListener('pointercancel', release);

  const keySteps: Record<string, number> = {
    ArrowLeft: -SEAM_KEY_STEP_PCT,
    ArrowDown: -SEAM_KEY_STEP_PCT,
    ArrowRight: SEAM_KEY_STEP_PCT,
    ArrowUp: SEAM_KEY_STEP_PCT,
  };
  knob.addEventListener('keydown', (e) => {
    const step = keySteps[e.key];
    if (step !== undefined) {
      e.preventDefault();
      seam.move(seam.value + step, SEAM_KEY_S);
    } else if (e.key === 'Home') {
      e.preventDefault();
      seam.move(SEAM_MIN_PCT);
    } else if (e.key === 'End') {
      e.preventDefault();
      seam.move(SEAM_MAX_PCT);
    }
  });
}

// desktop: the seam follows the mouse and snaps back to rest on leave
function followMouse(hero: HTMLElement, knob: HTMLElement, seam: Seam): void {
  const rest = Number(knob.getAttribute('aria-valuenow'));
  hero.addEventListener('pointermove', (e) => {
    if (knob.classList.contains('drag') || e.pointerType !== 'mouse') return;
    if (e.target instanceof Element && e.target.closest('.stk')) return;
    seam.move((e.clientX / innerWidth) * 100, SEAM_FOLLOW_S);
  });
  hero.addEventListener('mouseleave', () => {
    if (!knob.classList.contains('drag')) seam.move(rest, SEAM_RETURN_S);
  });
}

function stretchLettersNearCursor(
  { gsap }: MotionContext,
  hero: HTMLElement,
  chars: HTMLElement[],
): void {
  const setWidths = chars.map((c) =>
    gsap.quickTo(c, '--w', { duration: KIN_S, ease: 'power3.out' }),
  );
  const widthAt = gsap.utils.mapRange(0, KIN_REACH_PX, KIN_NEAR_WDTH, KIN_FAR_WDTH);
  let x = 0;
  let y = 0;
  let isQueued = false;
  // read every letter's box once per frame, then write
  const update = () => {
    isQueued = false;
    chars.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      if (!r.width) return;
      const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
      setWidths[i]?.(widthAt(Math.min(d, KIN_REACH_PX)));
    });
  };
  hero.addEventListener('mousemove', (e) => {
    x = e.clientX;
    y = e.clientY;
    if (isQueued) return;
    isQueued = true;
    requestAnimationFrame(update);
  });
  hero.addEventListener('mouseleave', () => {
    for (const setWidth of setWidths) setWidth(KIN_REST_WDTH);
  });
}

function makeStickersDraggable({ gsap, Draggable }: MotionContext, hero: HTMLElement): void {
  const shadow = (px: number) => `${px}px ${px}px 0 ${PALETTE.bCharcoal}`;
  // Draggable measures the page when it is created, so build each one the first time a pointer
  // reaches its sticker instead of during boot. pointerover always fires before pointerdown, for
  // mouse and touch alike, so the very first drag still works.
  for (const sticker of $$('.stk', hero)) {
    sticker.addEventListener('pointerover', () => createStickerDrag(sticker), { once: true });
  }

  function createStickerDrag(sticker: HTMLElement): void {
    Draggable.create(sticker, {
      type: 'x,y',
      bounds: hero,
      onPress() {
        gsap.to(sticker, {
          scale: STICKER_LIFT_SCALE,
          boxShadow: shadow(STICKER_LIFT_SHADOW_PX),
          duration: 0.12,
        });
      },
      onRelease() {
        gsap.to(sticker, {
          scale: 1,
          boxShadow: shadow(STICKER_REST_SHADOW_PX),
          duration: 0.3,
          ease: STICKER_POP,
        });
      },
    });
  }
}

// scroll out: the two halves split apart vertically and the stickers float off
function splitOnScroll({ gsap }: MotionContext, hero: HTMLElement): void {
  // Every piece shares one scroll range, so one scrubbed timeline drives them all. Its trigger
  // measures on the next tick, together with the rest of the page, not during hero boot.
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: M.scrub,
      invalidateOnRefresh: true,
    },
  });
  // move the contents, not the layers, so the textured ground never opens a gap
  const split = (layer: string, sign: number) =>
    tl.to(
      $$(`${layer} > *`, hero),
      { y: () => sign * innerHeight * SCROLL_SPLIT_VH, ease: 'none' },
      0,
    );
  split('.hA', -1);
  split('.hB', 1);
  for (const wrap of $$('.stk-w', hero)) {
    const depth = Number(wrap.dataset.depth);
    tl.to(
      wrap,
      { y: -STICKER_RISE_PX * INT * depth, rotate: depth * STICKER_TILT_DEG, ease: 'none' },
      0,
    );
  }
}

function playIntro(ctx: MotionContext, hero: HTMLElement, chars: HTMLElement[], seam: Seam): void {
  if (ctx.isReducedMotion) return;
  const { gsap } = ctx;
  const q = gsap.utils.selector(hero);
  gsap
    .timeline({ delay: INTRO_DELAY_S })
    .fromTo(
      chars,
      { yPercent: INTRO_RISE_PCT, '--w': 62 },
      {
        yPercent: 0,
        '--w': KIN_REST_WDTH,
        duration: 0.7,
        ease: M.snap,
        stagger: { each: INTRO_CHAR_STAGGER_S, from: 'random' },
      },
      0,
    )
    .from(q('.hx-eye'), { clipPath: 'inset(0 100% 0 0)', ease: M.cut(5), duration: 0.4 }, 0.2)
    .from(
      q('.hx-sub, .hx-sub2'),
      { clipPath: 'inset(0 100% 0 0)', ease: M.cut(8), duration: 0.6 },
      0.4,
    )
    .fromTo(
      q('.seam'),
      { scaleY: 0 },
      { scaleY: 1, transformOrigin: 'top', ease: M.cut(6), duration: 0.45 },
      0.1,
    )
    .fromTo(
      q('.hx-cta'),
      { y: -80, rotate: -6, opacity: 0 },
      { y: 0, rotate: 0, opacity: 1, ease: M.drop, duration: 0.55 },
      0.55,
    )
    .fromTo(
      q('.stk'),
      { scale: 0, rotate: -30 },
      { scale: 1, rotate: 0, ease: STICKER_POP, duration: 0.45, stagger: 0.08 },
      0.7,
    )
    // the terminal prints line by line, the receipt feeds out of the printer, then SOLD is stamped once
    .from(q('.term .code'), { clipPath: 'inset(0 0 100% 0)', ease: M.cut(7), duration: 0.9 }, 0.75)
    .fromTo(
      q('.rcpt'),
      { clipPath: 'inset(-40px -40px 100% -40px)' },
      {
        clipPath: 'inset(-40px -40px -40px -40px)',
        ease: M.cut(8),
        duration: 0.8,
        clearProps: 'clipPath',
      },
      0.95,
    )
    .from(q('.rcpt .stamp'), { opacity: 0, scale: 1.6, ease: M.cut(3), duration: 0.24 }, 1.85);
  seam.playDemo();
}
