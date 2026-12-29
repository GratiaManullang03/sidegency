// The voyage: ships cross a parchment sea to Jakarta, then parcels travel on to other cities.
import { CITIES, HUB, INDONESIA } from '../../../../data/medieval/indonesia';
import type { City } from '../../../../data/medieval/types';
import {
  clamp,
  curveThrough,
  lookAt,
  mix,
  multiply,
  perspective,
  project,
  smoothstep,
  unprojectToPlane,
  type Mat4,
  type Vec2,
  type Vec3,
} from '../../../../lib/math';
import { MEDIEVAL_THREADS, PALETTE } from '../../../../lib/palette';
import { NO_TINT, tint } from '../colours';
import { createFollower } from '../follower';
import { createIslands } from '../islands';
import type { Cutout } from '../kit';
import { createScene, type Frame } from '../scene';
import islandShader from '../shaders/islands.glsl?raw';
import seaShader from '../shaders/sea.glsl?raw';
import shipShader from '../shaders/ship.glsl?raw';
import type { TextureName } from '../textures';
import type { SceneTools, ScrollScene } from './types';

const HAZE: Vec3 = [0.957, 0.72, 0.27];
const SEA_AREA = [-330, 430, -330, 230] as const;
/** Compass rose: x, z and radius. */
const ROSE: Vec3 = [6, 58, 7.5];
/** Part of the scroll by which the lead ship has arrived. */
const ARRIVED_AT = 0.46;
const PICK_HEIGHT = 1.5;
const PICK_FROM = 0.5;
const PARCEL_FROM = 0.6;
const MAX_PARCELS = 6;
const PARCEL_S = 1.4;
const MAX_RINGS = 3;
const RING_S = 1.6;
const OFF_MAP = -99;

/** Lead ship last, so it is drawn on top: lag behind the lead, sideways offset, size. */
const FLEET = [
  { id: 1, lag: 0.1, offset: -7, size: 4.2 },
  { id: 2, lag: 0.16, offset: 6, size: 3.6 },
  { id: 0, lag: 0, offset: 0, size: 5.4 },
] as const;

interface Place {
  name: string;
  x: number;
  z: number;
}

const toPlace = ({ name, lon, lat }: City): Place => ({
  name,
  x: (lon - INDONESIA.west) / INDONESIA.step,
  z: (INDONESIA.north - lat) / INDONESIA.step,
});

const hub = toPlace(HUB);
const cities = CITIES.map(toPlace);
const LANE: readonly Vec2[] = [
  [-70, 60],
  [-34, 50],
  [-4, 47],
  [16, 44],
  [hub.x - 2, hub.z + 3.5],
];

export interface VoyageScene extends ScrollScene {
  pointAt: (event: PointerEvent) => void;
  stopPointing: () => void;
  sendParcel: (event: MouseEvent) => void;
}

export async function createVoyageScene(
  { kit, pointer }: SceneTools,
  canvas: HTMLCanvasElement,
): Promise<VoyageScene> {
  const { engine } = kit;
  const { gl } = engine;
  await engine.load(['ship']);
  const drawSea = engine.program(seaShader);
  const drawIslands = engine.program(islandShader);
  const drawShip = engine.program(shipShader);
  const islands = createIslands(engine, INDONESIA);

  const progress = createFollower(0.14);
  let p = 0;
  let now = 0;
  let camera: Mat4 | null = null;
  let hovered: Vec2 = [OFF_MAP, OFF_MAP];
  let lift = 0;
  let parcels: { to: Place; sentAt: number }[] = [];
  let rings: { x: number; z: number; startedAt: number }[] = [];

  /** First at deck height behind the lead ship, then high above the islands. */
  function placeCamera(ship: Vec2, above: number, { aspect }: Frame): { eye: Vec3; m: Mat4 } {
    const isTall = aspect < 0.95;
    // an upright phone cannot show all of Indonesia at once, so the view travels east
    const pan = isTall ? mix(-26, 34, smoothstep(0.62, 0.98, p)) : 0;
    const deck: Vec3 = [ship[0] - 13 + pointer.x * 2, 5.2 - pointer.y, ship[1] + 15];
    const deckTarget: Vec3 = [ship[0] + 7, 3.4, ship[1] - 9];
    const sky: Vec3 = [
      66 + pan + pointer.x * 5,
      isTall ? 66 : 91,
      isTall ? 76 : 93 + pointer.y * 4,
    ];
    const skyTarget: Vec3 = [66 + pan, 0, 27];
    const between = (a: Vec3, b: Vec3): Vec3 => [
      mix(a[0], b[0], above),
      mix(a[1], b[1], above),
      mix(a[2], b[2], above),
    ];
    const eye = between(deck, sky);
    const lifted: Vec3 = [eye[0], eye[1] + Math.sin(above * Math.PI) * 6, eye[2]];
    const lens = perspective(isTall ? 1.9 : 2.05, aspect, 0.5, 700);
    // off-centre lens: keeps the picture clear of the heading and the text card
    lens[8] = isTall ? 0 : -mix(0.24, 0.29, above);
    lens[9] = isTall ? mix(-0.22, -0.14, above) : 0.05;
    return { eye: lifted, m: multiply(lens, lookAt(lifted, between(deckTarget, skyTarget))) };
  }

  function drawShips(m: Mat4, sail: number, above: number, time: number): void {
    for (const { id, lag, offset, size } of FLEET) {
      const along = sail - lag;
      const [x, z] = curveThrough(LANE, clamp(along, 0, 1));
      // followers that have not reached the start of the lane yet are still further out
      const waiting = along < 0 ? along * 60 : 0;
      const behind = lag ? -4 - id * 9 * above : 0;
      const spread = offset * (1 + above * (offset > 0 ? 1.2 : -0.6));
      const width = size * mix(1, 1.55, above);
      drawShip(
        {
          m,
          r: [x + behind + waiting, 0, z + spread, width],
          tl: above * 0.85,
          t: time + id * 2.1,
        },
        kit.quad,
        engine.get('ship'),
      );
    }
  }

  function drawIslandBlocks(m: Mat4, eye: Vec3, above: number, time: number): void {
    lift += ((hovered[0] > OFF_MAP / 2 ? 1 : 0) - lift) * 0.12;
    rings = rings.filter((ring) => time - ring.startedAt < RING_S);
    const ring = (i: number): Vec3 => {
      const found = rings[i];
      return found ? [found.x, found.z, time - found.startedAt] : [0, 0, -1];
    };
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    drawIslands(
      {
        m,
        eye,
        t: time,
        rise: smoothstep(0.04, 0.4, p),
        hs: mix(0.42, 1, above),
        hov: [...hovered, lift],
        g0: ring(0),
        g1: ring(1),
        g2: ring(2),
        fogc: HAZE,
      },
      islands.mesh,
      undefined,
      islands.count,
    );
    gl.disable(gl.DEPTH_TEST);
  }

  function draw(frame: Frame): void {
    const { aspect, time } = frame;
    pointer.ease();
    now = time;
    p = progress.step();
    const isTall = aspect < 0.95;
    const sail = clamp(p / ARRIVED_AT);
    const above = smoothstep(0.4, 0.66, p);
    const { eye, m } = placeCamera(curveThrough(LANE, sail), above, frame);
    camera = m;

    gl.clearColor(...HAZE, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const cloud = (name: TextureName, options: Cutout) => kit.centred(m, name, options);
    if (above < 0.9) {
      const alpha = 1 - above;
      const sway = Math.sin(time * 0.05) * 8;
      cloud('cloud1', {
        at: [eye[0] + 60 + sway, 12, eye[2] - 190],
        width: 90,
        ratio: 0.39,
        tint: tint(HAZE, 0.45),
        alpha,
      });
      cloud('cloud2', {
        at: [eye[0] + 190, 6, eye[2] - 170],
        width: 100,
        ratio: 0.38,
        tint: tint(HAZE, 0.35),
        alpha,
      });
      cloud('cloud3', {
        at: [eye[0] - 40, 26, eye[2] - 200],
        width: 80,
        ratio: 0.3,
        tint: tint(HAZE, 0.55),
        alpha,
      });
    }
    drawSea({ m, r: SEA_AREA, t: time, sc: 0.42, eye, rose: ROSE, fogc: HAZE }, kit.quad);
    drawIslandBlocks(m, eye, above, time);
    drawShips(m, sail, above, time);
    const veil = { tint: NO_TINT, alpha: above * 0.95 };
    cloud('cloud3', {
      at: [116 + Math.sin(time * 0.1) * 3, 13, 62],
      width: 20,
      ratio: 0.3,
      ...veil,
    });
    if (isTall) return;
    cloud('cloud1', {
      at: [25 + Math.sin(time * 0.08) * 3, 11, -8],
      width: 17,
      ratio: 0.39,
      ...veil,
    });
  }

  function drawLabels(ctx: CanvasRenderingContext2D, { width, height, scale, time }: Frame): void {
    const m = camera;
    if (!m || p < 0.3) return;
    const onScreen = (at: Vec3): Vec2 => {
      const [x, y] = project(m, at);
      return [(x * 0.5 + 0.5) * width, (0.5 - y * 0.5) * height];
    };
    /** Curve from the hub to a city that rises `arch` above the sea halfway. */
    const route =
      (to: Place, arch: number) =>
      (k: number): Vec2 =>
        onScreen([mix(hub.x, to.x, k), 2 + Math.sin(k * Math.PI) * arch, mix(hub.z, to.z, k)]);
    const stroke = (along: (k: number) => Vec2, upTo: number, colour: string, dash: number[]) => {
      ctx.strokeStyle = colour;
      ctx.lineWidth = 3 * scale;
      ctx.setLineDash(dash.map((d) => d * scale));
      ctx.beginPath();
      for (let i = 0; i <= 36 * upTo; i++) ctx.lineTo(...along(i / 36));
      ctx.stroke();
      ctx.setLineDash([]);
    };

    cities.forEach((city, i) => {
      const drawn = smoothstep(0.62 + i * 0.025, 0.76 + i * 0.025, p);
      if (drawn === 0) return;
      const along = route(city, 5 + Math.abs(city.x - hub.x) * 0.1);
      stroke(along, drawn, MEDIEVAL_THREADS.route, [9, 6]);
      if (drawn < 1) return;
      const [x, y] = along((time * 0.22 + i * 0.13) % 1);
      ctx.fillStyle = MEDIEVAL_THREADS.route;
      ctx.beginPath();
      ctx.arc(x, y, 5 * scale, 0, Math.PI * 2);
      ctx.fill();
    });

    parcels = parcels.filter(({ to, sentAt }) => {
      const k = (time - sentAt) / PARCEL_S;
      if (k >= 1) {
        rings = [{ x: to.x, z: to.z, startedAt: time }, ...rings].slice(0, MAX_RINGS);
        return false;
      }
      const along = route(to, 16);
      const eased = 1 - (1 - k) ** 2;
      stroke(along, eased, PALETTE.bCharcoal, []);
      drawParcel(ctx, along(eased), k * 6, 24 * scale, 2 * scale);
      return true;
    });

    ctx.font = `650 ${15 * scale}px "Schibsted Grotesk", sans-serif`;
    ctx.textBaseline = 'middle';
    [hub, ...cities].forEach((place, i) => {
      const shown =
        place === hub
          ? smoothstep(0.34, 0.42, p)
          : smoothstep(0.74 + i * 0.022, 0.78 + i * 0.022, p);
      if (shown < 0.02) return;
      ctx.globalAlpha = shown;
      drawLabel(ctx, place, onScreen([place.x, 2.6, place.z]), scale);
      ctx.globalAlpha = 1;
    });
  }

  /** Square of the map under the pointer, or null while the islands are not in view yet. */
  const squareAt = (event: MouseEvent): Vec2 | null => {
    if (!camera || p < PICK_FROM) return null;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = 1 - ((event.clientY - rect.top) / rect.height) * 2;
    return unprojectToPlane(camera, x, y, PICK_HEIGHT);
  };

  return {
    frame: createScene(engine, canvas, { draw, overlay: drawLabels }),
    setProgress: progress.set,
    pointAt: (event) => {
      hovered = squareAt(event) ?? [OFF_MAP, OFF_MAP];
    },
    stopPointing: () => {
      hovered = [OFF_MAP, OFF_MAP];
    },
    sendParcel: (event) => {
      const square = squareAt(event);
      if (!square || p < PARCEL_FROM || parcels.length >= MAX_PARCELS) return;
      const distance = (place: Place) => Math.hypot(place.x - square[0], place.z - square[1]);
      const nearest = cities.reduce((a, b) => (distance(a) < distance(b) ? a : b));
      parcels.push({ to: nearest, sentAt: now });
    },
  };
}

function drawParcel(
  ctx: CanvasRenderingContext2D,
  [x, y]: Vec2,
  angle: number,
  size: number,
  lineWidth: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = PALETTE.bTerracotta;
  ctx.fillRect(-size / 2, -size / 2, size, size);
  // ribbon
  ctx.fillStyle = PALETTE.bSand;
  ctx.fillRect(-size * 0.1, -size / 2, size * 0.2, size);
  ctx.fillRect(-size / 2, -size * 0.1, size, size * 0.2);
  ctx.strokeStyle = PALETTE.bCharcoal;
  ctx.lineWidth = lineWidth;
  ctx.strokeRect(-size / 2, -size / 2, size, size);
  ctx.restore();
}

/** How far a label sits above its city, in label heights; keeps close neighbours apart. */
const LABEL_RISE: Readonly<Record<string, number>> = { [HUB.name]: 1.2, Denpasar: -0.1 };
/** Too close to the right edge for a label on its right. */
const LABEL_ON_LEFT = 'Jayapura';

function drawLabel(ctx: CanvasRenderingContext2D, place: Place, [x, y]: Vec2, scale: number): void {
  const height = 25 * scale;
  const width = ctx.measureText(place.name).width + 16 * scale;
  const left = place.name === LABEL_ON_LEFT ? x - width - 8 * scale : x + 8 * scale;
  const top = y - height * (LABEL_RISE[place.name] ?? 0.5);
  ctx.fillStyle = place.name === HUB.name ? PALETTE.bTerracotta : PALETTE.bCharcoal;
  ctx.fillRect(x - 5 * scale, y - 5 * scale, 10 * scale, 10 * scale);
  ctx.fillStyle = PALETTE.bSand;
  ctx.fillRect(left, top, width, height);
  ctx.strokeStyle = PALETTE.bCharcoal;
  ctx.lineWidth = 1.5 * scale;
  ctx.strokeRect(left, top, width, height);
  ctx.fillStyle = PALETTE.bCharcoal;
  ctx.fillText(place.name, left + 8 * scale, top + height / 2 + scale);
}
