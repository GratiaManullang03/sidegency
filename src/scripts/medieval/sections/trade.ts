// Selling in Indonesia: ships sail in, then parcels travel between the islands. The still version
// shows the finished map instead.
import { $$, mustGet } from '../../core/dom';
import type { MedievalContext } from '../core/context';
import { createProgress } from '../core/progress';
import { showScene } from '../core/visible';
import { createVoyageScene } from '../gl/scenes/voyage';
import { drawStillMap } from './still-map';

/** The card about selling makes way for the one about creators once the islands are in view. */
const CREATORS_AT = 0.58;
const HINT_AT = 0.8;

export function initTrade({ ScrollTrigger, scenes, motion }: MedievalContext): void {
  const section = mustGet('.trade');
  if (!motion) {
    drawStillMap(mustGet<HTMLCanvasElement>('#map'));
    return;
  }
  const sea = mustGet<HTMLCanvasElement>('.sea', section);
  const [selling, creators] = $$('.cols article', section);
  const voyage = createProgress();
  const update = (progress: number) => {
    voyage.set(progress);
    section.classList.toggle('late', progress > HINT_AT);
    selling?.classList.toggle('off', progress >= CREATORS_AT);
    creators?.classList.toggle('off', progress < CREATORS_AT);
  };
  ScrollTrigger.create({
    trigger: section,
    start: 'top 15%',
    end: 'bottom 200%',
    onUpdate: (self) => update(self.progress),
    onRefresh: (self) => update(self.progress),
  });
  scenes.add('voyage', section, async (tools) => {
    const scene = await createVoyageScene(tools, sea);
    voyage.attach(scene.setProgress);
    sea.addEventListener('pointermove', scene.pointAt);
    sea.addEventListener('pointerleave', scene.stopPointing);
    sea.addEventListener('click', scene.sendParcel);
    showScene(sea, scene.frame);
  });
}
