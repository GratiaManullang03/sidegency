// Animated websites: the tapestry weaves itself, then turns into a painting on scroll.
import { TAPESTRY } from '../../../data/medieval/tapestry';
import { MQ } from '../../../lib/breakpoints';
import type { Vec2 } from '../../../lib/math';
import { MEDIEVAL_THREADS, PALETTE } from '../../../lib/palette';
import { mustGet } from '../../core/dom';
import type { MedievalContext } from '../core/context';
import { createProgress } from '../core/progress';
import { createStitches, type Thread } from '../core/stitches';
import { showScene } from '../core/visible';
import { createPaintingScene } from '../gl/scenes/painting';
import { createTapestryWallScene } from '../gl/scenes/tapestry-wall';

/** The index in this list is the digit in TAPESTRY.stitches. */
const THREADS: readonly Thread[] = [
  [PALETTE.bSand, MEDIEVAL_THREADS.sandShade],
  [PALETTE.bTeal, MEDIEVAL_THREADS.tealShade],
  [PALETTE.bSaffron, MEDIEVAL_THREADS.saffronShade],
  [PALETTE.bTerracotta, MEDIEVAL_THREADS.terracottaShade],
  [PALETTE.bCharcoal, MEDIEVAL_THREADS.charcoalShade],
  [MEDIEVAL_THREADS.straw, MEDIEVAL_THREADS.strawShade],
  [MEDIEVAL_THREADS.ochre, MEDIEVAL_THREADS.ochreShade],
  [MEDIEVAL_THREADS.moss, MEDIEVAL_THREADS.mossShade],
  [MEDIEVAL_THREADS.sage, MEDIEVAL_THREADS.sageShade],
  [MEDIEVAL_THREADS.umber, MEDIEVAL_THREADS.umberShade],
];

export function initLoom(ctx: MedievalContext): void {
  const { ScrollTrigger, scenes, motion } = ctx;
  const section = mustGet('.loom');
  const cloth = mustGet<HTMLCanvasElement>('#tap');
  const tapestry = createStitches(cloth, TAPESTRY, THREADS, motion !== null);
  if (!motion) return;

  const wall = mustGet<HTMLCanvasElement>('.back canvas', section);
  const canvas = mustGet<HTMLCanvasElement>('.paint', section);
  const pinned = matchMedia(MQ.pinned);
  const compact = matchMedia(MQ.compact);
  const painting = createProgress();

  mustGet('#reweave').addEventListener('click', () => {
    // the painting covers the cloth, so go back to where it has not started yet
    if (painting.value > 0.01) {
      // weave on arrival: on the way there the painting still finishes the cloth
      ctx.go(section.getBoundingClientRect().top + scrollY, tapestry.reweave);
      return;
    }
    tapestry.reweave();
  });

  const update = (progress: number) => {
    if (progress > 0.02) tapestry.finish();
    painting.set(progress);
  };
  ScrollTrigger.create({
    trigger: section,
    start: () => (pinned.matches ? 'top -40%' : 'top -30%'),
    end: () => (pinned.matches ? 'bottom 215%' : 'bottom 145%'),
    onUpdate: (self) => update(self.progress),
    onRefresh: (self) => update(self.progress),
  });

  scenes.add('tapestry wall', section, (tools) => {
    const scene = createTapestryWallScene(tools, wall);
    const placeLights = () => {
      if (compact.matches) {
        scene.setLights([innerWidth * 0.88, 40], [innerWidth * 0.6, 60]);
        return;
      }
      const a = cloth.getBoundingClientRect();
      const b = wall.getBoundingClientRect();
      const torch: Vec2 = [a.left - b.left - 34, a.top - b.top + 70];
      scene.setLights(torch, [a.left - b.left + a.width / 2, a.top - b.top + 40]);
    };
    ScrollTrigger.addEventListener('refresh', placeLights);
    placeLights();
    showScene(wall, scene.frame);
  });
  scenes.add('painting', section, async (tools) => {
    const scene = await createPaintingScene(tools, canvas);
    painting.attach(scene.setProgress);
    showScene(canvas, scene.frame);
  });
}
