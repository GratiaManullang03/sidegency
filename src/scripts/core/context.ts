import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import Lenis from 'lenis';
import { isFinePointer, isReducedMotion } from './env';
import { M } from './motion';

const SCROLL_TO_S = 1.1;
const LENIS_LERP = 0.12;

export interface MotionContext {
  gsap: typeof gsap;
  ScrollTrigger: typeof ScrollTrigger;
  Draggable: typeof Draggable;
  lenis: Lenis;
  isReducedMotion: boolean;
  isFinePointer: boolean;
  /** Smooth-scroll ke selector, elemen, atau offset (0 = atas). */
  go: (target: string | HTMLElement | number) => void;
}

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

/** Register plugin, buat Lenis (dalam keadaan stop), sambungkan ke gsap.ticker. */
export function createMotionContext(): MotionContext {
  gsap.registerPlugin(ScrollTrigger, Draggable);
  gsap.defaults({ duration: M.dur, ease: M.snap });

  const reduced = isReducedMotion();
  // `.nm` lets CSS show final states (e.g. manifesto highlights) that motion would otherwise reveal
  document.documentElement.classList.toggle('nm', reduced);
  const lenis = new Lenis({
    lerp: reduced ? 1 : LENIS_LERP,
    smoothWheel: !reduced,
    // the wheel scrolls a long message in the form before it scrolls the page
    allowNestedScroll: true,
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  // the preloader starts it again once the tape is in
  lenis.stop();

  return {
    gsap,
    ScrollTrigger,
    Draggable,
    lenis,
    isReducedMotion: reduced,
    isFinePointer: isFinePointer(),
    go: (target) =>
      lenis.scrollTo(target, {
        offset: 0,
        duration: reduced ? 0 : SCROLL_TO_S,
        easing: easeOutQuart,
      }),
  };
}
