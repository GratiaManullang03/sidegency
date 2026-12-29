// Bundles: two banners drop open in the great hall and swing with the scroll speed.
import { clamp } from '../../../lib/math';
import { $$, mustGet } from '../../core/dom';
import type { MedievalContext } from '../core/context';
import { createProgress } from '../core/progress';
import { runWhileVisible, showScene } from '../core/visible';
import { createGreatHallScene } from '../gl/scenes/great-hall';

const CLOSED = 'polygon(0 0, 100% 0, 100% 0%, 50% 0%, 0 0%)';
const OPEN = 'polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 84px), 0 100%)';
const MAX_SCROLL_SPEED = 60;
const MAX_PUSH_PX = 40;
const MAX_TURN_DEG = 7;

interface Flag {
  el: HTMLElement;
  /** Tilt towards the visitor, from scrolling, and its speed. */
  tilt: number;
  tiltSpeed: number;
  /** Turn to the side, from the pointer, and its speed. */
  turn: number;
  turnSpeed: number;
}

export function initBundles({ gsap, ScrollTrigger, scenes, motion }: MedievalContext): void {
  if (!motion) return;
  const section = mustGet('.bund');
  const hall = mustGet('.hall', section);
  gsap.fromTo(
    '.cloth',
    { clipPath: CLOSED },
    {
      clipPath: OPEN,
      duration: 1.3,
      ease: 'power3.out',
      stagger: 0.18,
      scrollTrigger: { trigger: hall, start: 'top 72%' },
    },
  );

  const flags = $$('.flag', hall).map((el): Flag => ({
    el,
    tilt: 0,
    tiltSpeed: 0,
    turn: 0,
    turnSpeed: 0,
  }));
  for (const flag of flags) {
    flag.el.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      flag.turnSpeed -= clamp(event.movementX, -MAX_PUSH_PX, MAX_PUSH_PX) * 0.012;
    });
  }
  runWhileVisible(hall, (time) => {
    const wind = clamp(motion.lenis.velocity, -MAX_SCROLL_SPEED, MAX_SCROLL_SPEED) * 0.06;
    flags.forEach((flag, i) => {
      flag.tiltSpeed = (flag.tiltSpeed + (wind - flag.tilt) * 0.05) * 0.93;
      flag.tilt += flag.tiltSpeed;
      flag.turnSpeed = (flag.turnSpeed - flag.turn * 0.035) * 0.965;
      flag.turn += flag.turnSpeed * 0.35;
      const sway = Math.sin(time * 0.9 + i * 1.7) * 0.45;
      const turn = sway + clamp(flag.turn, -MAX_TURN_DEG, MAX_TURN_DEG);
      const tilt = (flag.tilt * 2.4).toFixed(2);
      flag.el.style.transform = `perspective(1200px) rotateX(${tilt}deg) rotate(${turn.toFixed(3)}deg)`;
    });
  });

  const canvas = mustGet<HTMLCanvasElement>('.back canvas', section);
  const walk = createProgress();
  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (self) => walk.set(self.progress),
    onRefresh: (self) => walk.set(self.progress),
  });
  scenes.add('great hall', section, (tools) => {
    const scene = createGreatHallScene(tools, canvas);
    walk.attach(scene.setProgress);
    showScene(canvas, scene.frame);
  });
}
