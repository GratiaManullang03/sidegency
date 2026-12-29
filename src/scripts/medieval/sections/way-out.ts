// The letter and the footer share one scene: first the doors open, then the visitor steps outside.
import { mustGet } from '../../core/dom';
import type { MedievalContext } from '../core/context';
import { createProgress } from '../core/progress';
import { showScene } from '../core/visible';
import { createWayOutScene } from '../gl/scenes/way-out';

export function initWayOut({ gsap, ScrollTrigger, scenes, motion }: MedievalContext): void {
  // the build can be older than this year
  mustGet('#yr').textContent = String(new Date().getFullYear());
  if (!motion) return;
  const section = mustGet('.leave');
  const footer = mustGet('footer', section);
  const canvas = mustGet<HTMLCanvasElement>('.back canvas', section);
  const doors = createProgress();
  const outside = createProgress();
  ScrollTrigger.create({
    trigger: section,
    start: 'top 45%',
    end: 'top -75%',
    onUpdate: (self) => doors.set(self.progress),
    onRefresh: (self) => doors.set(self.progress),
  });
  ScrollTrigger.create({
    trigger: footer,
    start: 'top 85%',
    end: 'bottom bottom',
    onUpdate: (self) => outside.set(self.progress),
    onRefresh: (self) => outside.set(self.progress),
  });
  gsap.fromTo(
    mustGet('.big', footer),
    { yPercent: 40, opacity: 0 },
    {
      yPercent: 0,
      opacity: 1,
      ease: 'power2.out',
      scrollTrigger: { trigger: footer, start: 'top -35%', end: 'bottom bottom', scrub: 0.6 },
    },
  );
  scenes.add('way out', section, (tools) => {
    const scene = createWayOutScene(tools, canvas);
    doors.attach(scene.setLetter);
    outside.attach(scene.setFooter);
    showScene(canvas, scene.frame);
  });
}
