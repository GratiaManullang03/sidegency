// Props the scenes share: sky, castle, land, hall, doors, flames, banners and the dragon.
import { MEDIEVAL_THREADS, PALETTE } from '../../../lib/palette';
import { smoothstep, type Mat4, type Vec2, type Vec3, type Vec4 } from '../../../lib/math';
import type { DrawProgram, Engine, Mesh } from './engine';
import { NO_TINT } from './colours';
import bannerShader from './shaders/banner.glsl?raw';
import castleShader from './shaders/castle.glsl?raw';
import clothShader from './shaders/cloth.glsl?raw';
import doorShader from './shaders/door.glsl?raw';
import dotShader from './shaders/dot.glsl?raw';
import dragonShader from './shaders/dragon.glsl?raw';
import flameShader from './shaders/flame.glsl?raw';
import floorShader from './shaders/floor.glsl?raw';
import hallFlagShader from './shaders/hall-flag.glsl?raw';
import landShader from './shaders/land.glsl?raw';
import passageShader from './shaders/passage.glsl?raw';
import planeShader from './shaders/plane.glsl?raw';
import skyShader from './shaders/sky.glsl?raw';
import type { TextureName } from './textures';

/** Pointed arches as half width, height where the curve starts, and offset of its centre. */
export const GATE_ARCH: Vec3 = [0.425, 0.47, 0.097];
export const HALL_ARCH: Vec3 = [0.98, 1.05, 0.25];
export const HALL_LENGTH = 9.4;
/** Distance between two pairs of flames in the hall; passage.glsl and floor.glsl repeat it. */
export const FLAME_SPACING = 1.55;
export const FIRST_FLAME_Z = -0.95;
/** Height and width of banner-1 and banner-2. */
const BANNER = { height: 1.32, ratio: 320 / 760 } as const;
const HALL_FLAG_NUMERALS = ['I', 'II', 'III', 'IV', 'V'] as const;

/** Path to the castle: its sideways bend and its slope. Mirrors shaders/lib/path.glsl. */
export const pathX = (z: number) => 0.95 * Math.sin(z * 0.36) * smoothstep(0.4, 5, z);
export const pathY = (z: number) => -1.35 * smoothstep(0, 14, z);

export interface Cutout {
  /** Left edge, bottom edge, depth. */
  at: Vec3;
  width: number;
  /** Height divided by width. */
  ratio: number;
  tint?: Vec4;
  alpha?: number;
  isFlipped?: boolean;
}

export interface DragonPose {
  at: Vec3;
  width: number;
  rotation: number;
}

export interface Kit {
  engine: Engine;
  quad: Mesh;
  strip: Mesh;
  sky: (left: number, top: number, width: number, height: number) => void;
  cutout: (m: Mat4, name: TextureName, options: Cutout) => void;
  /** Cloud or mountain range, placed by its middle. */
  centred: (m: Mat4, name: TextureName, options: Cutout) => void;
  castle: (m: Mat4) => void;
  /** Hill and path between two depths; `isFront` fades the edge under the castle wall. */
  land: (m: Mat4, range: Vec2, isFront: boolean) => void;
  hall: (m: Mat4, arch: Vec3, range: Vec2, time: number) => void;
  gatePassage: (m: Mat4, range: Vec2, time: number, open: number) => void;
  floor: (m: Mat4, halfWidth: number, range: Vec2, time: number) => void;
  doors: (m: Mat4, open: number) => void;
  /** Woven cloth at the end of the hall; `flatness` 1 hides the weave. */
  cloth: (m: Mat4, z: number, time: number, flatness: number, extraSize?: number) => void;
  flame: (m: Mat4, at: Vec3, size: number, time: number, id: number) => void;
  ember: (m: Mat4, aspect: number, at: Vec3, size: number, colour: Vec4, id: number) => void;
  /** Banner on a pole beside the path. */
  banner: (m: Mat4, name: TextureName, x: number, z: number, side: Side, wave: Wave) => void;
  hallFlag: (m: Mat4, index: number, at: Vec3, side: Side, time: number) => void;
  dragon: (m: Mat4, pose: DragonPose, time: number) => void;
}

export type Side = -1 | 1;
export const SIDES: readonly Side[] = [-1, 1];

interface Wave {
  time: number;
  alpha: number;
}

function drawHallFlag(numeral: string, ground: string, ink: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas is not available');
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(8, 0);
  ctx.lineTo(248, 0);
  ctx.lineTo(248, 500);
  ctx.lineTo(128, 430);
  ctx.lineTo(8, 500);
  ctx.fill();
  ctx.strokeStyle = MEDIEVAL_THREADS.ink;
  ctx.lineWidth = 8;
  ctx.stroke();
  // stepped triangles along the top, as on songket cloth
  ctx.fillStyle = ink;
  for (let k = 0; k < 28; k++) {
    ctx.fillRect(16 + k * 8, 14, 8, 8 + (4 - Math.abs((k % 8) - 4)) * 8);
  }
  // engraved folds
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = MEDIEVAL_THREADS.ink;
  for (let x = 16; x < 244; x += 5) {
    if (Math.sin(x * 0.07) < -0.1) ctx.fillRect(x, 60, 2, 400);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = ink;
  ctx.font = '150px "Jacquard 24"';
  ctx.textAlign = 'center';
  ctx.fillText(numeral, 128, 290);
  return canvas;
}

function createDragon(engine: Engine): Kit['dragon'] {
  // Body and near wing are separate cut-outs: the wing turns about the shoulder, so its claw and
  // finger bones stay rigid instead of being stretched with the picture.
  const draw: DrawProgram = engine.program(dragonShader);
  const mesh = engine.grid(80, 50);
  return (m, { at, width, rotation }, time) => {
    const pose = { m, r: [...at, width], t: time, rot: rotation, amp: 1, al: 1, c: NO_TINT };
    draw({ ...pose, wing: 0 }, mesh, engine.get('dragonBody'));
    draw({ ...pose, wing: 1 }, mesh, engine.get('dragonWing'));
  };
}

export async function createKit(engine: Engine): Promise<Kit> {
  await engine.load([
    'sky',
    'mountains',
    'castle',
    'cloud1',
    'cloud2',
    'cloud3',
    'banner1',
    'banner2',
    'dragonBody',
    'dragonWing',
  ]);
  // the numerals on the hall flags are drawn with the display font
  await document.fonts.load('80px "Jacquard 24"').catch(() => []);

  const quad = engine.grid(1, 1);
  const strip = engine.grid(14, 10);
  const landMesh = engine.grid(110, 170, (row) => (row / 170) ** 1.5);
  const tube = engine.grid(64, 40);

  const drawSky = engine.program(skyShader);
  const drawPlane = engine.program(planeShader);
  const drawBanner = engine.program(bannerShader);
  const drawCastle = engine.program(castleShader);
  const drawLand = engine.program(landShader);
  const drawPassage = engine.program(passageShader);
  const drawFloor = engine.program(floorShader);
  const drawDoor = engine.program(doorShader);
  const drawCloth = engine.program(clothShader);
  const drawFlame = engine.program(flameShader);
  const drawDot = engine.program(dotShader);
  const drawFlag = engine.program(hallFlagShader);

  const dragon = createDragon(engine);

  const { bTeal, bTerracotta, bSaffron, bSand } = PALETTE;
  const flagColours = [
    [bTeal, bSaffron],
    [bTerracotta, bSand],
    [bTeal, bSand],
    [bSaffron, bTeal],
    [bTerracotta, bSaffron],
  ] as const;
  const flags = flagColours.map(([ground, ink], i) =>
    engine.texture(drawHallFlag(HALL_FLAG_NUMERALS[i] ?? '', ground, ink)),
  );

  // a program that is used while it still compiles holds up the page
  await engine.compiled();

  const cutout: Kit['cutout'] = (
    m,
    name,
    { at, width, ratio, tint = NO_TINT, alpha = 1, isFlipped = false },
  ) => {
    const place = { m, r: [...at, width], h: width * ratio };
    drawPlane({ ...place, c: tint, al: alpha, fl: isFlipped ? 1 : 0 }, quad, engine.get(name));
  };

  return {
    engine,
    quad,
    strip,
    sky: (left, top, width, height) =>
      drawSky({ r: [left, top, width, height] }, quad, engine.get('sky')),
    cutout,
    centred: (m, name, options) => {
      const [x, y, z] = options.at;
      cutout(m, name, { ...options, at: [x - options.width / 2, y, z] });
    },
    castle: (m) => drawCastle({ m, G: GATE_ARCH }, quad, engine.get('castle')),
    land: (m, range, isFront) => drawLand({ m, zr: range, front: isFront ? 1 : 0 }, landMesh),
    hall: (m, arch, range, time) =>
      drawPassage({ m, G: arch, zr: range, t: time, kind: 0, open: 1 }, tube),
    gatePassage: (m, range, time, open) =>
      drawPassage({ m, G: GATE_ARCH, zr: range, t: time, kind: 1, open }, tube),
    floor: (m, halfWidth, range, time) => drawFloor({ m, f: [halfWidth, ...range], t: time }, quad),
    doors: (m, open) => {
      for (const side of SIDES) {
        drawDoor({ m, G: GATE_ARCH, an: open * 1.62, sd: side, z: -0.2 }, quad);
      }
    },
    cloth: (m, z, time, flatness, extraSize = 0) =>
      drawCloth({ m, z, t: time, flat_: flatness, big: extraSize }, strip),
    flame: (m, at, size, time, id) => drawFlame({ m, r: [...at, size], t: time, id }, quad),
    ember: (m, aspect, at, size, colour, id) =>
      drawDot({ m, asp: 1 / aspect, r: [...at, size], c: colour, id }, quad),
    banner: (m, name, x, z, side, { time, alpha }) => {
      const width = BANNER.height * BANNER.ratio;
      const left = side > 0 ? x - width * 0.075 : x - width * 0.925;
      const place = { m, r: [left, pathY(z) - 0.06, z, width], w: BANNER.height, t: time };
      const look = { fl: side < 0 ? 1 : 0, c: NO_TINT, al: alpha };
      drawBanner({ ...place, ...look }, strip, engine.get(name));
    },
    hallFlag: (m, index, at, side, time) => {
      const flag = flags[index];
      if (!flag) return;
      drawFlag({ m, r: [...at, 1], sd: side, t: time }, strip, flag);
    },
    dragon,
  };
}

/** Which of the two banner cloths hangs at a spot, so neighbours and opposite sides differ. */
export const bannerName = (index: number, side: Side): TextureName =>
  (index + (side > 0 ? 1 : 0)) % 2 ? 'banner1' : 'banner2';

/** Sky window that fits the canvas: width and height of the part of the painting to show. */
export function skyWindow(aspect: number, height: number, maxWidth: number): Vec2 {
  const width = Math.min(maxWidth, (height * aspect) / 1.5);
  return [width, (width / aspect) * 1.5];
}

/** Small up-and-down of someone walking, faded in and out by `amount`. */
export const footstep = (z: number, height: number, amount: number) =>
  Math.sin(z * 4.2) * height * amount;
