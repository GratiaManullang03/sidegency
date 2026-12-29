// The way out: the hall's doors open on the clouds, the letter is written on the threshold, and
// the footer steps outside. It is the hero's own gateway, seen from the inside.
import {
  clamp,
  lookAt,
  mix,
  multiply,
  perspective,
  smoothstep,
  type Mat4,
  type Vec3,
} from '../../../../lib/math';
import { tint } from '../colours';
import { createFollower } from '../follower';
import { bannerName, footstep, GATE_ARCH, HALL_ARCH, pathX, SIDES, skyWindow } from '../kit';
import { createScene, type Frame } from '../scene';
import shader from '../shaders/gate-wall.glsl?raw';
import type { TextureName } from '../textures';
import type { DrawFrame, SceneTools } from './types';

const CLOUDS = 15;
const CLOUD_NAMES = ['cloud1', 'cloud2', 'cloud3'] as const satisfies readonly TextureName[];
const BANNER_DEPTHS = [6.7, 4.7, 2.9] as const;
const HALL_END_Z = -6;
/** From here on the doors have swung clear of the wall and are drawn after it. */
const DOORS_CLEAR = 0.28;

const RIDGE: Vec3 = [0.08, 0.27, 0.3];
const CLOUD_MIST: Vec3 = [0.08, 0.23, 0.27];

export interface WayOutScene {
  frame: DrawFrame;
  /** Progress of the letter: the walk to the doors, which open. */
  setLetter: (progress: number) => void;
  /** Progress of the footer: the step outside. */
  setFooter: (progress: number) => void;
}

const drifting = Array.from({ length: CLOUDS }, (_, i) => ({
  name: CLOUD_NAMES[i % 3] ?? 'cloud1',
  x: Math.sin(i * 31.7) * 0.9,
  y: Math.sin(i * 17.3),
  z: 10 + ((i * 37) % 15) * 3.1,
  width: 9 + (i % 4) * 3,
  speed: 0.1 + (i % 5) * 0.035,
})).sort((a, b) => b.z - a.z);

export function createWayOutScene(
  { kit, pointer }: SceneTools,
  canvas: HTMLCanvasElement,
): WayOutScene {
  const drawGateWall = kit.engine.program(shader);
  const letter = createFollower(0.12);
  const footer = createFollower(0.12);

  /** The clouds are the only thing that moves out there. */
  function drawClouds(m: Mat4, focal: number, { aspect, time }: Frame): void {
    for (const cloud of drifting) {
      const { z } = cloud;
      const reach = ((z * aspect) / focal) * 1.25 + cloud.width;
      const travelled = cloud.x * reach + time * cloud.speed * (1 + 14 / z);
      // wraps around from one side to the other, fading at the edges
      const x = (((travelled % (2 * reach)) + 3 * reach) % (2 * reach)) - reach;
      const y = z * (z > 34 ? 0.045 : -0.05) + cloud.y * z * 0.07 - 1.2;
      kit.centred(m, cloud.name, {
        at: [x, y, z],
        width: cloud.width,
        ratio: 0.36,
        tint: tint(CLOUD_MIST, clamp(z / 95)),
        alpha: smoothstep(reach, reach * 0.82, Math.abs(x)),
      });
    }
  }

  function drawGate(m: Mat4, z: number, open: number, time: number): void {
    kit.gatePassage(m, [0, -0.32], time, 1);
    kit.floor(m, GATE_ARCH[0], [0.02, -0.32], time);
    const isInHall = z < -0.35;
    if (!isInHall) {
      kit.doors(m, open);
      return;
    }
    if (open < DOORS_CLEAR) kit.doors(m, open);
    kit.hall(m, HALL_ARCH, [-0.32, HALL_END_Z], time);
    kit.floor(m, HALL_ARCH[0], [-0.32, HALL_END_Z], time);
    drawGateWall({ m, G: GATE_ARCH, H: HALL_ARCH, t: time, open }, kit.quad);
    for (const side of SIDES) kit.flame(m, [side * 0.76, 0.7, -0.36], 0.22, time, side);
    if (open >= DOORS_CLEAR) kit.doors(m, open);
  }

  function draw(frame: Frame): void {
    const { aspect, time } = frame;
    pointer.ease();
    const p = letter.step();
    const step = footer.step();
    const out = step * step * (3 - 2 * step);
    const isTall = aspect < 0.9;
    const focal = isTall ? 1.5 : 1.9;
    const open = smoothstep(0.08, 0.62, p);

    const threshold = mix(-3.1, isTall ? -1 : -0.86, smoothstep(0.12, 1, p));
    const z = mix(threshold, isTall ? 0.7 : 0.85, out);
    const walking = smoothstep(0, 0.1, out) * (1 - smoothstep(0.85, 1, out));
    const height =
      mix(0.6, isTall ? 1.05 : 0.95, smoothstep(0.25, 1, out)) + footstep(z, 0.012, walking);
    const eye: Vec3 = [pointer.x * 0.05 * (1 + out * 3), height - pointer.y * 0.03, z];
    const lookUp = mix(0.02, isTall ? 0.9 : 1, smoothstep(0.3, 1, out));
    const target: Vec3 = [pointer.x * 0.1, height + lookUp, z + 10];
    const lens = perspective(focal, aspect, 0.02, 160);
    // shifts the gate to the right of the letter, and back to the middle for the footer
    if (!isTall) lens[8] = -0.4 * (1 - smoothstep(0, 0.45, out)) * smoothstep(0, 0.5, p);
    const m = multiply(lens, lookAt(eye, target));

    const [skyWidth, skyHeight] = skyWindow(aspect, 0.4, 0.9);
    const skyLeft = 0.5 - skyWidth / 2 + pointer.x * 0.008 + Math.sin(time * 0.02) * 0.01;
    kit.sky(skyLeft, mix(0.3, 0.24, out), skyWidth, skyHeight);
    kit.centred(m, 'mountains', {
      at: [3, -29, 62],
      width: 150,
      ratio: 0.3763,
      tint: tint(RIDGE, 0.3),
    });
    drawClouds(m, focal, frame);
    if (open > 0) kit.land(m, [30, 0], true);
    BANNER_DEPTHS.forEach((depth, i) => {
      if (depth <= z + 0.4) return;
      const wave = { time: time + i, alpha: smoothstep(0.4, 1.4, depth - z) };
      for (const side of SIDES) {
        kit.banner(m, bannerName(i, side), pathX(depth) + side * 0.84, depth, side, wave);
      }
    });
    if (z < 0) drawGate(m, z, open, time);
  }

  return {
    frame: createScene(kit.engine, canvas, { draw }),
    setLetter: letter.set,
    setFooter: footer.set,
  };
}
