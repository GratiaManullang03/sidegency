// Gratia and Piere: one move only. A gothic arch opens in the cloth and shows two still pictures.
import { mix, type Vec2, type Vec4 } from '../../../../lib/math';
import { createChangeCheck, createFollower } from '../follower';
import { createScene, setView, type Frame } from '../scene';
import shader from '../shaders/arch-window.glsl?raw';
import type { SceneTools, ScrollScene } from './types';

interface Picture {
  name: 'workshop' | 'harbour';
  size: Vec2;
  /** Point of the picture that stays in view when it is cropped, 0–1. */
  focus: Vec2;
}

const WORKSHOP: Picture = { name: 'workshop', size: [1116, 1024], focus: [0.86, 0.5] };
const HARBOUR: Picture = { name: 'harbour', size: [1390, 1024], focus: [0.03, 0.5] };
/** Stacked on a phone, the pictures are cropped to a wider part. */
const STACKED_FOCUS = { workshop: [0.92, 0.5], harbour: [0.12, 0.5] } as const;

export async function createArchWindowScene(
  { kit }: SceneTools,
  canvas: HTMLCanvasElement,
  firstSide: HTMLElement,
): Promise<ScrollScene> {
  const { engine } = kit;
  await engine.load(['workshop', 'harbour']);
  const drawPicture = engine.program(shader);
  const progress = createFollower(0.16);
  const hasChanged = createChangeCheck();

  const draw = (frame: Frame) => {
    const { width, height, cssWidth, cssHeight } = frame;
    const p = progress.step();
    const side = { width: firstSide.offsetWidth, height: firstSide.offsetHeight };
    if (!hasChanged(width, height, p, side.width, side.height)) return false;

    const picture = ({ name, size }: Picture, focus: Vec2, box: Vec4) => {
      setView(engine, ...box);
      // clipped to its half, but the arch is measured on the whole canvas
      engine.gl.viewport(0, 0, width, height);
      drawPicture(
        {
          res: [width, height],
          box,
          im: size,
          foc: focus,
          zoom: mix(1.22, 1, p),
          open: p * p * (3 - 2 * p),
        },
        kit.quad,
        engine.get(name),
      );
    };

    const isStacked = side.width > cssWidth * 0.9;
    if (isStacked) {
      const split = Math.round(height * (1 - (firstSide.offsetTop + side.height) / cssHeight));
      picture(WORKSHOP, STACKED_FOCUS.workshop, [0, split, width, height - split]);
      picture(HARBOUR, STACKED_FOCUS.harbour, [0, 0, width, split]);
    } else {
      const split = Math.round((width * side.width) / cssWidth);
      picture(WORKSHOP, WORKSHOP.focus, [0, 0, split, height]);
      picture(HARBOUR, HARBOUR.focus, [split, 0, width - split, height]);
    }
    setView(engine, 0, 0, width, height);
    return true;
  };

  return {
    frame: createScene(engine, canvas, { draw, maxPixelRatio: 2 }),
    setProgress: progress.set,
  };
}
