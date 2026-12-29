// Gratia and Piere: a gothic arch opens on two pictures, then the text fades in.
import { MQ } from '../../../lib/breakpoints';
import { smoothstep } from '../../../lib/math';
import { mustGet } from '../../core/dom';
import type { MedievalContext } from '../core/context';
import { createProgress } from '../core/progress';
import { showScene } from '../core/visible';
import { createArchWindowScene } from '../gl/scenes/arch-window';
import type { Header } from './header';

const TEXT_AT = 0.56;
const PICTURES_OPEN_AT = 0.62;

export function initSides(
  { ScrollTrigger, scenes, motion }: MedievalContext,
  header: Header,
): void {
  if (!motion) return;
  const section = mustGet('.sides');
  const canvas = mustGet<HTMLCanvasElement>('.back canvas', section);
  const pinned = matchMedia(MQ.pinned);
  const opening = createProgress();
  const update = (progress: number) => {
    opening.set(smoothstep(0, 1, progress));
    section.classList.toggle('shown', progress > TEXT_AT);
    header.setPicturesOpen(opening.value > PICTURES_OPEN_AT);
  };
  ScrollTrigger.create({
    trigger: section,
    start: 'top 75%',
    end: () => (pinned.matches ? 'bottom 230%' : 'top -10%'),
    onUpdate: (self) => update(self.progress),
    onRefresh: (self) => update(self.progress),
  });
  scenes.add('sides', section, async (tools) => {
    const scene = await createArchWindowScene(tools, canvas, mustGet('.side.a', section));
    opening.attach(scene.setProgress);
    showScene(canvas, scene.frame);
  });
}
