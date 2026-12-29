// A picture of square stitches on a 2D canvas. It weaves itself row by row; afterwards the
// stitches give way to the pointer and spring back.
import type { StitchGrid } from '../../../data/medieval/types';
import { clamp } from '../../../lib/math';
import { MEDIEVAL_THREADS, PALETTE } from '../../../lib/palette';
import { get2d, pixelRatio } from './elements';
import { onceVisible, runWhileVisible } from './visible';

/** Thread colour and the slightly darker one it alternates with, like a checkerboard. */
export type Thread = readonly [colour: string, shade: string];

export interface Stitches {
  /** Skips to the finished picture. */
  finish: () => void;
  reweave: () => void;
}

const WEAVE_S = 3.6;
/** Radius in stitches in which the pointer pushes them aside. */
const REACH = 9;
const MAX_PUSH = 3;
const SPRING = 0.09;
const DAMPING = 0.84;
const WAVE_S = 2.6;
const WAVE_SPEED = 85;
const WAVE_WIDTH = 5;
const MAX_WAVES = 4;
/** Below this much movement the cloth counts as still and is not drawn again. */
const RESTING = 2;
const VISIBLE_TO_START = 0.3;

interface Point {
  x: number;
  y: number;
}

interface Wave extends Point {
  startedAt: number;
}

export function createStitches(
  canvas: HTMLCanvasElement,
  { width, height, stitches }: StitchGrid,
  threads: readonly Thread[],
  isAnimated: boolean,
): Stitches {
  const ctx = get2d(canvas);
  const count = width * height;
  const offsetX = new Float32Array(count);
  const offsetY = new Float32Array(count);
  const speedX = new Float32Array(count);
  const speedY = new Float32Array(count);
  const columnOf = (i: number) => i % width;
  const rowOf = (i: number) => Math.floor(i / width);

  // stitches of one colour are drawn together, so the fill style changes rarely
  const groups = threads.flatMap((thread, digit) =>
    thread.map((colour, odd) => ({
      colour,
      members: Array.from({ length: count }, (_, i) => i).filter(
        (i) => stitches[i] === String(digit) && (columnOf(i) + rowOf(i)) % 2 === odd,
      ),
    })),
  );

  let woven = isAnimated ? 0 : 1;
  let startedAt: number | null = null;
  let cell = 1;
  let isAwake = true;
  let pointer: Point | null = null;
  let lastPointer: Point | null = null;
  let waves: Wave[] = [];

  /** Adds to a stitch's speed; the arrays hold `count` numbers, so the index always exists. */
  const push = (i: number, x: number, y: number) => {
    speedX[i] = (speedX[i] ?? 0) + x;
    speedY[i] = (speedY[i] ?? 0) + y;
  };

  function pushFromPointer(at: Point): void {
    const from = lastPointer ?? at;
    const dragX = clamp(at.x - from.x, -MAX_PUSH, MAX_PUSH);
    const dragY = clamp(at.y - from.y, -MAX_PUSH, MAX_PUSH);
    lastPointer = at;
    const [top, bottom] = [Math.max(0, Math.ceil(at.y - REACH)), Math.min(height, at.y + REACH)];
    const [left, right] = [Math.max(0, Math.ceil(at.x - REACH)), Math.min(width, at.x + REACH)];
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right; x++) {
        const dx = x - at.x;
        const dy = y - at.y;
        const distance = Math.hypot(dx, dy);
        if (distance >= REACH) continue;
        const force = (1 - distance / REACH) ** 2;
        const away = 0.5 / (distance + 0.5);
        push(y * width + x, (dx * away + dragX * 0.35) * force, (dy * away + dragY * 0.35) * force);
      }
    }
  }

  function pushFromWave(wave: Wave, now: number): void {
    const age = now - wave.startedAt;
    const radius = age * WAVE_SPEED;
    for (let i = 0; i < count; i++) {
      const dx = columnOf(i) - wave.x;
      const dy = rowOf(i) - wave.y;
      const distance = Math.hypot(dx, dy);
      const fromCrest = Math.abs(distance - radius);
      if (fromCrest >= WAVE_WIDTH) continue;
      const force = (1 - fromCrest / WAVE_WIDTH) * 0.55 * (1 - age / WAVE_S);
      push(i, (dx / (distance + 1)) * force, (dy / (distance + 1)) * force);
    }
  }

  /** Moves every stitch one step back towards its place; returns how much is still moving. */
  function settle(): number {
    let movement = 0;
    for (let i = 0; i < count; i++) {
      const x = offsetX[i] ?? 0;
      const y = offsetY[i] ?? 0;
      const vx = ((speedX[i] ?? 0) - x * SPRING) * DAMPING;
      const vy = ((speedY[i] ?? 0) - y * SPRING) * DAMPING;
      speedX[i] = vx;
      speedY[i] = vy;
      offsetX[i] = x + vx;
      offsetY[i] = y + vy;
      movement += Math.abs(vx) + Math.abs(vy);
    }
    return movement;
  }

  function drawBareWarp(emptyHeight: number): void {
    ctx.clearRect(0, 0, canvas.width, emptyHeight);
    ctx.globalAlpha = 0.33;
    ctx.fillStyle = PALETTE.bSand;
    for (let x = 0; x < width; x += 2) {
      ctx.fillRect((x + 0.4) * cell, 0, Math.max(1, cell * 0.16), emptyHeight);
    }
    ctx.globalAlpha = 1;
  }

  /** The cloth grows from the bottom; each row is woven from alternating sides. */
  function drawCloth(): void {
    const rows = woven * (height + 1);
    const current = Math.floor(rows);
    const part = rows - current;
    const isWeaving = woven < 1;
    const currentRow = height - current - 1;
    const isLeftwards = current % 2 === 1;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = MEDIEVAL_THREADS.backing;
    const clothTop = (1 - Math.min(1, rows / height)) * canvas.height;
    ctx.fillRect(0, clothTop, canvas.width, canvas.height);
    if (isWeaving) drawBareWarp((height - rows) * cell);

    const isWoven = (x: number, y: number) => {
      if (!isWeaving || y > currentRow) return true;
      return y === currentRow && (isLeftwards ? width - 1 - x : x) <= part * width;
    };
    const size = cell * 0.95;
    for (const { colour, members } of groups) {
      ctx.fillStyle = colour;
      for (const i of members) {
        const x = columnOf(i);
        const y = rowOf(i);
        if (!isWoven(x, y)) continue;
        ctx.fillRect((x + (offsetX[i] ?? 0)) * cell, (y + (offsetY[i] ?? 0)) * cell, size, size);
      }
    }
    if (!isWeaving) return;
    // the shuttle
    const shuttleX = (isLeftwards ? 1 - part : part) * width;
    ctx.fillStyle = PALETTE.bSaffron;
    ctx.fillRect((shuttleX - 5) * cell, (currentRow - 0.5) * cell, 10 * cell, 2 * cell);
  }

  function frame(now: number): void {
    if (!isAwake) return;
    if (woven < 1) {
      if (startedAt !== null) woven = clamp((now - startedAt) / WEAVE_S);
      drawCloth();
      return;
    }
    if (pointer) pushFromPointer(pointer);
    waves = waves.filter((wave) => now - wave.startedAt < WAVE_S);
    for (const wave of waves) pushFromWave(wave, now);
    const movement = settle();
    drawCloth();
    isAwake = movement > RESTING || waves.length > 0 || pointer !== null;
  }

  const resize = () => {
    const wanted = Math.round(canvas.clientWidth * pixelRatio());
    if (!wanted) return;
    canvas.width = wanted;
    canvas.height = Math.round((wanted * height) / width);
    cell = wanted / width;
    isAwake = true;
    drawCloth();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  const weaveFromStart = () => {
    startedAt = performance.now() / 1000;
    isAwake = true;
  };

  if (isAnimated) {
    const stitchAt = (event: PointerEvent): Point => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((event.clientX - rect.left) / rect.width) * width,
        y: ((event.clientY - rect.top) / rect.height) * height,
      };
    };
    canvas.addEventListener('pointermove', (event) => {
      pointer = stitchAt(event);
      isAwake = true;
    });
    canvas.addEventListener('pointerleave', () => {
      pointer = null;
      lastPointer = null;
    });
    canvas.addEventListener('pointerdown', (event) => {
      if (waves.length >= MAX_WAVES) return;
      waves.push({ ...stitchAt(event), startedAt: performance.now() / 1000 });
      isAwake = true;
    });
    runWhileVisible(canvas, frame);
    onceVisible(canvas, VISIBLE_TO_START, weaveFromStart);
  }

  return {
    finish: () => {
      if (woven === 1) return;
      woven = 1;
      isAwake = true;
    },
    reweave: () => {
      for (const field of [offsetX, offsetY, speedX, speedY]) field.fill(0);
      waves = [];
      woven = 0;
      weaveFromStart();
    },
  };
}
