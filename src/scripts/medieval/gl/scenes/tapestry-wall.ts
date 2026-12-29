// The stone wall the tapestry hangs on, lit by a torch beside it.
import { orthographic, type Vec2 } from '../../../../lib/math';
import { createScene } from '../scene';
import shader from '../shaders/tapestry-wall.glsl?raw';
import type { DrawFrame, SceneTools } from './types';

const FLAME_PX = 62;
const FLAME_BASE_PX = 40;

export interface TapestryWallScene {
  frame: DrawFrame;
  /** Torch and second light, in CSS pixels from the canvas corner. */
  setLights: (torch: Vec2, second: Vec2) => void;
}

export function createTapestryWallScene(
  { kit }: SceneTools,
  canvas: HTMLCanvasElement,
): TapestryWallScene {
  const drawWall = kit.engine.program(shader);
  let torch: Vec2 = [0, 0];
  let second: Vec2 = [0, 0];

  return {
    frame: createScene(kit.engine, canvas, {
      maxPixelRatio: 1.25,
      draw: ({ width, height, aspect, cssWidth, cssHeight, scale, time }) => {
        const light = ([x, y]: Vec2): Vec2 => [x, cssHeight - y + FLAME_BASE_PX];
        const dim = aspect < 0.9 ? 0.52 : 1;
        const lights = { L1: light(torch), L2: light(second) };
        drawWall({ res: [cssWidth, cssHeight], ...lights, t: time, dim }, kit.quad);
        const base = height - (torch[1] + FLAME_BASE_PX) * scale;
        const m = orthographic(width, height);
        kit.flame(m, [torch[0] * scale, base, 0], FLAME_PX * scale, time, 1);
      },
    }),
    setLights: (first, other) => {
      torch = first;
      second = other;
    },
  };
}
