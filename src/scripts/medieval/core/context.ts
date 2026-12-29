// What every module of the medieval page needs: GSAP, smooth scrolling, the language and the
// 3D scenes. Created once by main.ts.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { clamp } from '../../../lib/math';
import { createEngine, type Engine } from '../gl/engine';
import { readArtwork } from '../gl/textures';
import { createLanguage, type Language } from './language';
import { createSceneQueue, type SceneQueue } from './scene-queue';

const LENIS_LERP = 0.11;
/** Seconds of travel per screen height, within limits, when a link scrolls the page. */
const TRAVEL_S_PER_SCREEN = 0.55;
const MIN_TRAVEL_S = 1.2;
const MAX_TRAVEL_S = 3.4;

/** Set on <html> by the medieval view before first paint, unless reduced motion is asked for. */
const MOTION_CLASS = 'anim';

export interface MedievalContext {
  gsap: typeof gsap;
  ScrollTrigger: typeof ScrollTrigger;
  language: Language;
  scenes: SceneQueue;
  /** The moving 3D version. Null in the still version: reduced motion, or no WebGL2. */
  motion: { engine: Engine; lenis: Lenis } | null;
  /** Scrolls to a position in the page; `onArrive` is skipped when the visitor interrupts. */
  go: (top: number, onArrive?: () => void) => void;
}

function createMotion(): MedievalContext['motion'] {
  const root = document.documentElement;
  if (!root.classList.contains(MOTION_CLASS)) return null;
  try {
    const engine = createEngine(readArtwork());
    const lenis = new Lenis({ lerp: LENIS_LERP, anchors: false, allowNestedScroll: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    return { engine, lenis };
  } catch (error) {
    // every section also has a still layout, which this class switches off
    root.classList.remove(MOTION_CLASS);
    if (import.meta.env.DEV) console.warn('[medieval] still version:', error);
    return null;
  }
}

export function createMedievalContext(): MedievalContext {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const motion = createMotion();
  return {
    gsap,
    ScrollTrigger,
    language: createLanguage(),
    scenes: createSceneQueue(),
    motion,
    go: (top, onArrive) => {
      if (!motion) {
        scrollTo({ top });
        onArrive?.();
        return;
      }
      const travel = (Math.abs(top - scrollY) / innerHeight) * TRAVEL_S_PER_SCREEN;
      motion.lenis.scrollTo(top, {
        duration: clamp(travel, MIN_TRAVEL_S, MAX_TRAVEL_S),
        ...(onArrive && { onComplete: onArrive }),
      });
    },
  };
}
