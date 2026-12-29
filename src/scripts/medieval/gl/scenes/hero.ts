// The hero is one small 3D world: the castle stands still at z = 0 and the camera walks up the
// path, through the doors and down the hall to a woven cloth.
import {
  clamp,
  lookAt,
  mix,
  multiply,
  perspective,
  smoothstep,
  type Mat4,
  type Vec3,
  type Vec4,
} from '../../../../lib/math';
import { SAFFRON, SAND, SMOKE, TERRACOTTA, tint } from '../colours';
import {
  bannerName,
  FIRST_FLAME_Z,
  FLAME_SPACING,
  footstep,
  GATE_ARCH,
  HALL_ARCH,
  HALL_LENGTH,
  pathX,
  pathY,
  SIDES,
  skyWindow,
  type Side,
} from '../kit';
import { createPointer } from '../pointer';
import { createScene, type Frame } from '../scene';
import type { TextureName } from '../textures';
import type { SceneTools, ScrollScene } from './types';

const MAX_PIXEL_RATIO = 1.75;
const POINTER_EASE = 0.05;
/** Seconds the opening glide takes. */
const INTRO_S = 2.6;
/** Below this aspect ratio the scene is framed for a phone held upright. */
const TALL_ASPECT = 0.9;
/** Part of the scroll by which the dragon has flown over the visitor. */
const DRAGON_GONE_AT = 0.36;
const DRAGON_RATIO = 0.6093;
const FIRE_S = 1.1;
const MAX_SPARKS = 240;
const DRIFTING_EMBERS = 26;
const NEAR = 0.02;
const FAR = 160;

const MIST: Vec3 = [0.06, 0.24, 0.27];
const FAR_RIDGE: Vec3 = [0.03, 0.16, 0.18];
const VALLEY_MIST: Vec3 = [0.05, 0.22, 0.25];
const NIGHT: Vec3 = [0.03, 0.13, 0.15];

const BANNER_SPOTS: readonly { z: number; sides: readonly Side[] }[] = [
  { z: 1.2, sides: SIDES },
  { z: 2.9, sides: SIDES },
  { z: 4.7, sides: SIDES },
  // the left one would stand in front of the headline
  { z: 6.7, sides: [1] },
];

interface Spark {
  life: number;
  duration: number;
  x: number;
  y: number;
  z: number;
  speedX: number;
  speedY: number;
  size: number;
  id: number;
}

/** Where the dragon is on screen: centre and half size in clip space. */
interface ScreenBox {
  x: number;
  y: number;
  halfWidth: number;
  halfHeight: number;
}

export interface HeroScene extends ScrollScene {
  breatheFire: () => void;
  /** Whether a point, in CSS pixels from the canvas corner, is on the dragon. */
  isOnDragon: (x: number, y: number) => boolean;
}

const pseudoRandom = (seed: number) => Math.sin(seed) * 0.5 + 0.5;

function sparkColour(age: number): Vec3 {
  if (age < 0.16) return SAND;
  if (age < 0.5) return SAFFRON;
  if (age < 0.8) return TERRACOTTA;
  return SMOKE;
}

/** Depth of the camera for a scroll position: path, doorway, hall, cloth. */
function walkTo(progress: number, start: number): number {
  if (progress > 0.6) {
    const k = clamp((progress - 0.6) / 0.28);
    return mix(0.55, -HALL_LENGTH + 0.42, k * k * (3 - 2 * k));
  }
  if (progress > 0.5) return mix(1.15, 0.55, smoothstep(0.5, 0.6, progress));
  const walk = clamp(progress / 0.5);
  const eased = walk * walk * (3 - 2 * walk) * 0.35 + walk * 0.65;
  return mix(start, 1.15, 1 - (1 - eased) ** 1.35);
}

export function createHeroScene({ kit }: SceneTools, canvas: HTMLCanvasElement): HeroScene {
  const { engine } = kit;
  const { gl } = engine;
  const pointer = createPointer(POINTER_EASE);
  let progress = 0;
  let intro = 0;
  let fireLeft = 0;
  let dragonBox: ScreenBox | null = null;
  let cssSize: readonly [number, number] = [1, 1];

  const sparks: Spark[] = [];
  const embers = Array.from({ length: DRIFTING_EMBERS }, (_, i) => ({
    x: pseudoRandom(i * 91.7),
    y: pseudoRandom(i * 47.3),
    depth: pseudoRandom(i * 13.1),
  }));

  function drawLandscape(m: Mat4, yaw: number, near: number, { aspect, time }: Frame): void {
    const isTall = aspect < TALL_ASPECT;
    const [skyWidth, skyHeight] = skyWindow(aspect, 0.62 - 0.14 * near, 0.94);
    const drift = Math.sin(time * 0.02) * 0.01;
    const skyLeft = clamp(0.5 - skyWidth / 2 + yaw * 0.25 + drift, 0, 1 - skyWidth);
    kit.sky(skyLeft, 0.9 - skyHeight, skyWidth, skyHeight);

    const wind = time * 0.12;
    const range = { width: 142, ratio: 0.3763 };
    kit.centred(m, 'cloud2', {
      at: [-20 + wind, 7, -62],
      width: 34,
      ratio: 0.38,
      tint: tint(MIST, 0.35),
    });
    kit.centred(m, 'cloud3', {
      at: [27 - wind, 9, -60],
      width: 40,
      ratio: 0.3,
      tint: tint(MIST, 0.25),
    });
    kit.centred(m, 'mountains', { at: isTall ? [-4, -29, -48] : [-17, -31, -48], ...range });
    kit.centred(m, 'cloud3', { at: [13 + wind * 0.5, 1.5, -30], width: 15, ratio: 0.3 });
    kit.centred(m, 'mountains', {
      at: [isTall ? 10 : -6, -31, -26],
      width: 100,
      ratio: range.ratio,
      tint: tint(FAR_RIDGE, 0.28),
      isFlipped: true,
    });
    kit.centred(m, 'cloud1', {
      at: [(isTall ? -14 : -17) - wind * 0.4, -1.2, -16],
      width: 11,
      ratio: 0.39,
      tint: tint(VALLEY_MIST, 0.45),
    });
    kit.land(m, [-9, 0.1], false);
  }

  function drawInside(m: Mat4, z: number, open: number, time: number): void {
    if (progress > 0.3) {
      kit.cloth(m, -HALL_LENGTH, time, smoothstep(0.86, 0.93, progress));
      if (z > -HALL_LENGTH + 0.5) drawHall(m, z, time);
    }
    if (z <= -0.3) return;
    kit.gatePassage(m, [-0.32, 0], time, open);
    kit.floor(m, GATE_ARCH[0], [-0.32, 0.02], time);
    if (open < 1 || z > -0.28) kit.doors(m, open);
  }

  function drawHall(m: Mat4, z: number, time: number): void {
    kit.hall(m, HALL_ARCH, [-HALL_LENGTH, -0.3], time);
    kit.floor(m, HALL_ARCH[0], [-HALL_LENGTH, -0.3], time);
    // far to near; the five services hang between the flames
    for (let i = 4; i >= 0; i--) {
      const flameZ = FIRST_FLAME_Z - i * FLAME_SPACING;
      const side: Side = i % 2 ? 1 : -1;
      if (flameZ - 0.8 < z) {
        const at: Vec3 = [side * (HALL_ARCH[0] - 0.06), 0.62, flameZ - 0.78];
        kit.hallFlag(m, i, at, side > 0 ? -1 : 1, time);
      }
      if (flameZ >= z - 0.05) continue;
      for (const s of SIDES) {
        kit.flame(m, [s * (HALL_ARCH[0] - 0.12), 0.78, flameZ], 0.2, time, i + s * 0.3);
      }
    }
  }

  function drawForeground(m: Mat4, z: number, { aspect, time }: Frame): void {
    const cloud = (name: TextureName, at: Vec3, width: number, ratio: number) => {
      if (at[2] >= z - 0.3) return;
      kit.centred(m, name, { at, width, ratio, alpha: smoothstep(0.3, 2.2, z - at[2]) });
    };
    kit.castle(m);
    kit.land(m, [0, 17], true);
    cloud('cloud2', [8.2 + Math.sin(time * 0.12) * 0.4, -1.7, 1.6], 7, 0.38);
    BANNER_SPOTS.forEach((spot, i) => {
      if (spot.z >= z - 0.12) return;
      const wave = { time: time + i, alpha: smoothstep(0.12, 0.5, z - spot.z) };
      for (const side of spot.sides) {
        kit.banner(m, bannerName(i, side), pathX(spot.z) + side * 0.78, spot.z, side, wave);
      }
    });
    cloud('cloud3', [5.6 + Math.sin(time * 0.15) * 0.3, pathY(9.4) - 1.15, 8.6], 4.6, 0.3);
    for (const { x, y, depth } of embers) {
      const rise = (y + time * (0.012 + depth * 0.02)) % 1;
      const sway = Math.sin(time * 0.6 + depth * 9) * 0.4;
      const at: Vec3 = [(x - 0.5) * 14 + sway, rise * 8 - 1, 2 + depth * 5];
      const colour = tint(depth > 0.5 ? SAFFRON : TERRACOTTA, 0.9 * Math.sin(rise * Math.PI));
      kit.ember(m, aspect, at, 0.018 + depth * 0.02, colour, x);
    }
  }

  function addSparks(mouth: Vec3, rotation: number, width: number, delta: number): void {
    const count = Math.min(12, Math.ceil(delta * 190));
    for (let i = 0; i < count && sparks.length < MAX_SPARKS; i++) {
      const angle = Math.PI + 0.32 + rotation + (Math.random() - 0.5) * 0.42;
      const speed = width * (0.42 + Math.random() * 0.25);
      sparks.push({
        life: 1,
        duration: 0.75 + Math.random() * 0.5,
        x: mouth[0],
        y: mouth[1],
        z: mouth[2] + 0.02,
        speedX: Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed,
        size: width * (0.012 + Math.random() * 0.016),
        id: Math.random(),
      });
    }
  }

  function drawSparks(m: Mat4, width: number, { aspect, delta }: Frame): void {
    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i];
      if (!spark) continue;
      spark.life -= delta / spark.duration;
      if (spark.life <= 0) sparks.splice(i, 1);
    }
    for (const spark of sparks) {
      spark.x += spark.speedX * delta;
      spark.y += spark.speedY * delta;
      spark.speedX *= 0.985;
      spark.speedY = spark.speedY * 0.985 + width * 0.1 * delta;
      const age = 1 - spark.life;
      const shrink = age > 0.8 ? (1 - age) * 5 : 1;
      const colour: Vec4 = tint(sparkColour(age), 1);
      const size = spark.size * (1 + age * 4.2) * shrink;
      kit.ember(m, aspect, [spark.x, spark.y, spark.z], size, colour, spark.id);
    }
  }

  /** The dragon circles the towers, then passes over the visitor's head. */
  function drawDragon(focal: number, entered: number, frame: Frame): void {
    const flight = progress / DRAGON_GONE_AT;
    if (flight >= 1) {
      dragonBox = null;
      return;
    }
    const { aspect, time, delta } = frame;
    const isTall = aspect < TALL_ASPECT;
    const m = perspective(focal, aspect, NEAR, FAR);
    const depth = mix(9, 1.5, flight ** 0.8);
    const halfWidth = (depth * aspect) / focal;
    const halfHeight = depth / focal;
    const away = 1 - entered;
    const startX = (isTall ? 0.16 : 0.47) + away * 1.6 + Math.sin(time * 0.35) * 0.015;
    const startY = (isTall ? -0.12 : 0.43) + away * 0.5 + Math.sin(time * 0.5) * 0.02;
    const span = isTall ? 1.6 : Math.min(0.98, 1.75 / aspect);
    const fullWidth = (span * 9 * aspect) / focal;

    const x = mix(startX * halfWidth, -halfWidth * 1.9, flight * flight);
    const y = mix(startY * halfHeight, halfHeight * 1.25, flight * flight);
    const width = mix(fullWidth, fullWidth * 0.62, flight);
    const rotation = -0.04 + flight * 0.28 + Math.sin(time * 0.5) * 0.02;
    const at: Vec3 = [x - pointer.x * 0.12, y - pointer.y * 0.08, -depth];
    kit.dragon(m, { at, width, rotation }, time);

    dragonBox = {
      x: x / halfWidth,
      y: y / halfHeight,
      halfWidth: width / halfWidth / 2,
      halfHeight: (width * DRAGON_RATIO) / halfHeight / 2,
    };
    if (fireLeft > 0) {
      fireLeft -= delta;
      // the mouth, measured in the picture and turned with the body
      const mouthX = (0.085 - 0.5) * width;
      const mouthY = (0.5 * DRAGON_RATIO - 0.315) * width;
      const [cos, sin] = [Math.cos(rotation), Math.sin(rotation)];
      const mouth: Vec3 = [
        x + mouthX * cos - mouthY * sin,
        y + mouthX * sin + mouthY * cos,
        -depth,
      ];
      addSparks(mouth, rotation, width, delta);
    }
    drawSparks(m, width, frame);
  }

  function draw(frame: Frame): void {
    const { aspect, delta, time } = frame;
    cssSize = [frame.cssWidth, frame.cssHeight];
    pointer.ease();
    intro = Math.min(1, intro + delta / INTRO_S);
    const entered = 1 - (1 - intro) ** 3;

    const isTall = aspect < TALL_ASPECT;
    const focal = isTall ? 1.75 : 2.3;
    const z = walkTo(progress, (isTall ? 15.5 : 11.6) + (1 - entered) * 2.2);
    const walk = clamp(progress / 0.5);
    const near = smoothstep(0, 0.85, walk);
    const open = smoothstep(0.5, 0.635, progress);
    const inHall = smoothstep(0.62, 0.84, progress);
    const stepping = smoothstep(0.02, 0.1, progress) * (1 - smoothstep(0.8, 0.9, progress));

    const isOutside = z > 0;
    const eye: Vec3 = [
      (isOutside ? pathX(z) : 0) + pointer.x * 0.35 * (1 - near * 0.8),
      (isOutside ? pathY(z) : 0) +
        mix(isTall ? 1.7 : 1.55, 0.56, smoothstep(0.1, 1, walk)) +
        0.55 * inHall +
        footstep(z, 0.018, stepping) -
        pointer.y * 0.16 * (1 - near * 0.7),
      z,
    ];
    // the castle starts to the right of the headline, then the visitor turns to face it
    const turn = 1 - smoothstep(0.05, 0.62, walk);
    const aside = isTall ? 0 : ((0.42 * aspect) / focal) * z;
    const gateHeight = isOutside ? mix(0.62, isTall ? 4.4 : 2.45, turn) : 0.6;
    const target: Vec3 = [
      mix(0, eye[0] - aside, turn) + pointer.x * 0.3,
      mix(gateHeight, 1.12, inHall),
      z > 0.9 ? 0 : z - 1,
    ];
    const m = multiply(perspective(focal, aspect, NEAR, FAR), lookAt(eye, target));

    gl.clearColor(...NIGHT, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const isBeforeGate = z > 0.03;
    if (isBeforeGate) {
      const yaw = Math.atan2(target[0] - eye[0], eye[2] - target[2]);
      drawLandscape(m, yaw, near, frame);
    }
    drawInside(m, z, open, time);
    if (isBeforeGate) drawForeground(m, z, frame);
    drawDragon(focal, entered, frame);
  }

  return {
    frame: createScene(engine, canvas, { draw, maxPixelRatio: MAX_PIXEL_RATIO }),
    setProgress: (value) => {
      progress = value;
    },
    breatheFire: () => {
      fireLeft = FIRE_S;
    },
    isOnDragon: (x, y) => {
      if (!dragonBox) return false;
      const clipX = (x / cssSize[0]) * 2 - 1;
      const clipY = 1 - (y / cssSize[1]) * 2;
      return (
        Math.abs(clipX - dragonBox.x) < dragonBox.halfWidth * 0.92 &&
        Math.abs(clipY - dragonBox.y) < dragonBox.halfHeight * 0.9
      );
    },
  };
}
