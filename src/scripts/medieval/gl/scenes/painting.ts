// The woven picture turns into the painting it was made from: every stitch splits into finer ones
// until the brushwork shows.
import { createChangeCheck, createFollower } from '../follower';
import { createScene } from '../scene';
import shader from '../shaders/painting.glsl?raw';
import type { SceneTools, ScrollScene } from './types';

export async function createPaintingScene(
  { kit }: SceneTools,
  canvas: HTMLCanvasElement,
): Promise<ScrollScene> {
  const { engine } = kit;
  await engine.load(['painting']);
  const drawPainting = engine.program(shader);
  const progress = createFollower(0.14);
  const hasChanged = createChangeCheck();

  return {
    frame: createScene(engine, canvas, {
      maxPixelRatio: 2,
      draw: ({ width, height }) => {
        const p = progress.step();
        if (!hasChanged(width, height, p)) return false;
        if (p > 0) drawPainting({ p }, kit.quad, engine.get('painting'));
        return true;
      },
    }),
    setProgress: progress.set,
  };
}
