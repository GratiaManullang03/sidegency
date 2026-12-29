// Hero: the scroll walks the camera from the valley, through the castle doors, to the cloth with
// the closing statement. Clicking the dragon makes it breathe fire.
import { MQ } from '../../../lib/breakpoints';
import { mustGet } from '../../core/dom';
import type { MedievalContext } from '../core/context';
import { splitWords } from '../core/split';
import { runWhileVisible } from '../core/visible';
import { createHeroScene, type HeroScene } from '../gl/scenes/hero';
import type { SceneTools } from '../gl/scenes/types';
import type { Header } from './header';

/** From here on the cloth fills the screen and the statement is written on it. */
const AT_CLOTH = 0.865;
const STATEMENT_AT = 0.885;
/** The headline shade clears while the dragon breathes fire. */
const FIRE_MS = 1700;

export interface Hero {
  /** Starts the 3D world; the rest of the page's scenes can load once this is done. */
  start: (tools: SceneTools) => void;
}

export function initMedievalHero(ctx: MedievalContext, header: Header): Hero {
  const { gsap, ScrollTrigger, language } = ctx;
  const stage = mustGet('.stage');
  const statement = mustGet('.state');
  const compact = matchMedia(MQ.compact);
  let scene: HeroScene | null = null;
  let walk: gsap.core.Timeline | null = null;

  const setWalk = (progress: number) => {
    scene?.setProgress(progress);
    stage.classList.toggle('in', progress > AT_CLOTH);
    header.setAtCloth(progress > AT_CLOTH);
  };

  /** Rebuilt after a change of language or layout, because its targets are replaced. */
  const buildWalk = () => {
    const isRebuild = walk !== null;
    walk?.scrollTrigger?.kill(true);
    walk?.revert();
    splitWords(statement);
    const camera = { progress: 0 };
    walk = gsap
      .timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: compact.matches ? '+=360%' : '+=440%',
          pin: true,
          scrub: 0.9,
          refreshPriority: 1,
        },
      })
      .to(camera, { progress: 1, duration: 1, onUpdate: () => setWalk(camera.progress) }, 0)
      .to('.hero-copy', { yPercent: -30, autoAlpha: 0, duration: 0.09 }, 0)
      .to('.fire', { autoAlpha: 0, duration: 0.05 }, 0.06)
      .to('.shade', { autoAlpha: 0, duration: 0.16 }, 0.02)
      .set(statement, { autoAlpha: 1 }, STATEMENT_AT)
      .fromTo(
        '.state .w',
        { opacity: 0, yPercent: 40 },
        { opacity: 1, yPercent: 0, duration: 0.02, stagger: { amount: 0.06 } },
        STATEMENT_AT,
      );
    if (isRebuild) ScrollTrigger.refresh();
  };

  const playIntro = () => {
    gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .from('h1 .l > span', { yPercent: 115, duration: 1.1, stagger: 0.12 }, 0.15)
      .from('.sub, .hero-copy .acts', { y: 26, opacity: 0, duration: 0.9, stagger: 0.12 }, 0.65);
  };

  const wireDragon = (dragon: HeroScene) => {
    let calmDown = 0;
    const breatheFire = () => {
      dragon.breatheFire();
      stage.classList.add('burn');
      clearTimeout(calmDown);
      calmDown = window.setTimeout(() => stage.classList.remove('burn'), FIRE_MS);
    };
    const isOnDragon = (event: MouseEvent) =>
      event.target instanceof Element &&
      !event.target.closest('a, button') &&
      dragon.isOnDragon(event.clientX, event.clientY - stage.getBoundingClientRect().top);
    stage.addEventListener('pointermove', (event) => {
      stage.style.cursor = isOnDragon(event) ? 'pointer' : '';
    });
    stage.addEventListener('click', (event) => {
      if (isOnDragon(event)) breatheFire();
    });
    mustGet('.fire').addEventListener('click', breatheFire);
  };

  if (ctx.motion) {
    language.onChange(buildWalk);
    compact.addEventListener('change', buildWalk);
    playIntro();
  }

  return {
    start: (tools) => {
      scene = createHeroScene(tools, mustGet<HTMLCanvasElement>('.world'));
      scene.setProgress(walk?.progress() ?? 0);
      wireDragon(scene);
      runWhileVisible(stage, scene.frame);
      stage.classList.add('gl');
    },
  };
}
