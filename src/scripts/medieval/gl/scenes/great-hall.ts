// The great hall behind the two bundles: a slow walk between the flames.
import { lookAt, mix, multiply, perspective, type Vec3 } from '../../../../lib/math';
import { createFollower } from '../follower';
import { FIRST_FLAME_Z, FLAME_SPACING, SIDES } from '../kit';
import { createScene } from '../scene';
import type { SceneTools, ScrollScene } from './types';

const ARCH: Vec3 = [2.3, 1.9, 0.7];
const LENGTH = 17;
const START_Z = 4;
const BANNER_RATIO = 1.5;

export function createGreatHallScene(
  { kit, pointer }: SceneTools,
  canvas: HTMLCanvasElement,
): ScrollScene {
  const progress = createFollower(0.1);

  return {
    frame: createScene(kit.engine, canvas, {
      maxPixelRatio: 1.3,
      draw: ({ aspect, time }) => {
        pointer.ease();
        const z = mix(2.2, -6.5, progress.step());
        const camera = lookAt(
          [pointer.x * 0.35, 1.75 - pointer.y * 0.15, z],
          [pointer.x * 0.1, 1.85, z - 6],
        );
        const m = multiply(perspective(aspect < 0.9 ? 1.5 : 1.9, aspect, 0.05, 60), camera);

        kit.cloth(m, -LENGTH, time, 0, 1.4);
        kit.hall(m, ARCH, [-LENGTH, START_Z], time);
        kit.floor(m, ARCH[0], [-LENGTH, START_Z], time);
        kit.cutout(m, 'banner1', {
          at: [-1.05, 0.42, -LENGTH + 0.4],
          width: 2.1,
          ratio: BANNER_RATIO,
        });
        for (let i = 11; i >= -2; i--) {
          const flameZ = FIRST_FLAME_Z - i * FLAME_SPACING;
          if (flameZ >= z - 0.3) continue;
          for (const side of SIDES) {
            if (i % 2 === 0) {
              kit.cutout(m, i % 4 ? 'banner1' : 'banner2', {
                at: [side * 1.72 - 0.32, 1.72, flameZ - 0.5],
                width: 0.64,
                ratio: BANNER_RATIO,
                isFlipped: side > 0,
              });
            }
            kit.flame(m, [side * (ARCH[0] - 0.2), 1, flameZ], 0.34, time, i + side * 0.3);
          }
        }
      },
    }),
    setProgress: progress.set,
  };
}
