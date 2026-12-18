// TODO(T1.2): port once/cut/drop/kin from archive/legacy/script.js lines 59-65

/** Scales travel distances: 1 = default, 0.6 = calmer, 1.4 = wilder. */
export const INT = 1;

export const M = {
  snap: 'expo.out',
  drop: 'back.out(2.4)',
  cut: (n: number) => `steps(${n})`,
  dur: 0.55,
  scrub: 0.4,
} as const;

export function once(trigger: gsap.DOMTarget, start = 'top 82%'): ScrollTrigger.Vars {
  return { trigger, start, once: true };
}

export function drop(
  _targets: gsap.TweenTarget,
  _trigger?: gsap.DOMTarget,
  _vars: gsap.TweenVars = {},
): void {}

export function cut(_targets: gsap.TweenTarget, _trigger?: gsap.DOMTarget): void {}

export function kin(
  _el: HTMLElement,
  _trigger?: gsap.DOMTarget,
  _start = 'top 85%',
): HTMLElement[] {
  return [];
}
