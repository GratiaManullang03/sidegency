// Behind the MVP section the castle goes from ink sketch to stone to lights on.
import { smoothstep } from '../../../../lib/math';
import { createFollower } from '../follower';
import { createScene } from '../scene';
import shader from '../shaders/blueprint.glsl?raw';
import type { SceneTools, ScrollScene } from './types';

const CASTLE_RATIO = 988 / 1364;

export function createBlueprintScene(
  { kit, pointer }: SceneTools,
  canvas: HTMLCanvasElement,
): ScrollScene {
  const drawCastle = kit.engine.program(shader);
  const progress = createFollower(0.12);

  return {
    frame: createScene(kit.engine, canvas, {
      maxPixelRatio: 1.4,
      draw: ({ aspect, time }) => {
        pointer.ease();
        const p = progress.step();
        const isTall = aspect < 1;
        const width = isTall ? 1.35 : 0.74;
        const height = width * aspect * CASTLE_RATIO;
        const left = isTall ? -0.18 : 0.3 - pointer.x * 0.006;
        drawCastle(
          {
            r: [left, -0.05 * height + pointer.y * 0.006, width, height],
            ink: smoothstep(0, 0.28, p),
            col: smoothstep(0.42, 0.86, p),
            t: time,
          },
          kit.quad,
          kit.engine.get('castle'),
        );
      },
    }),
    setProgress: progress.set,
  };
}
