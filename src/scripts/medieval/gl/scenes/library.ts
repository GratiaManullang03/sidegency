// A library behind the assistant: a candle follows the pointer, and the shelves glow while an
// answer comes out of the notes.
import { orthographic } from '../../../../lib/math';
import { SAFFRON, tint } from '../colours';
import { createScene } from '../scene';
import shader from '../shaders/library.glsl?raw';
import type { DrawFrame, SceneTools } from './types';

const CANDLE_EASE = 0.06;
const GLOW_EASE = 0.05;
const SPARKS = 9;
const FLAME_PX = 58;
const FLAME_DROP_PX = 62;

export interface LibraryScene {
  frame: DrawFrame;
  setGlowing: (isGlowing: boolean) => void;
}

export function createLibraryScene(
  { kit }: SceneTools,
  canvas: HTMLCanvasElement,
  section: HTMLElement,
): LibraryScene {
  const drawShelves = kit.engine.program(shader);
  let isGlowing = false;
  let glow = 0;
  let candleX = 0.3;
  let candleY = 0.5;
  /** Pointer over the section, 0–1; null until it has been there. */
  let pointed: readonly [number, number] | null = null;

  section.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointed = [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height];
  });

  return {
    frame: createScene(kit.engine, canvas, {
      maxPixelRatio: 1.3,
      draw: ({ width, height, aspect, cssWidth, cssHeight, scale, time }) => {
        const [x, y] = pointed ?? [
          0.28 + 0.16 * Math.sin(time * 0.3),
          0.45 + 0.1 * Math.sin(time * 0.43),
        ];
        candleX += (x - candleX) * CANDLE_EASE;
        candleY += (y - candleY) * CANDLE_EASE;
        glow += ((isGlowing ? 1 : 0) - glow) * GLOW_EASE;
        const cssX = candleX * cssWidth;
        const cssY = (1 - candleY) * cssHeight;
        drawShelves({ res: [cssWidth, cssHeight], M: [cssX, cssY], t: time, heat: glow }, kit.quad);

        const m = orthographic(width, height);
        for (let i = 0; i < SPARKS; i++) {
          const rise = (i * 0.23 + time * 0.025) % 1;
          const angle = i * 2.4 + time * 0.2;
          const sparkX = (cssX + Math.cos(angle) * (40 + rise * 190)) * scale;
          const sparkY = (cssY + 20 + rise * 260) * scale;
          const colour = tint(SAFFRON, Math.sin(rise * Math.PI) * 0.9);
          kit.ember(m, aspect, [sparkX, sparkY, 0], (1.6 + (i % 3)) * scale, colour, i);
        }
        const flameY = (cssY - FLAME_DROP_PX) * scale;
        kit.flame(m, [cssX * scale, flameY, 0], FLAME_PX * scale, time, 7);
      },
    }),
    setGlowing: (value) => {
      isGlowing = value;
    },
  };
}
