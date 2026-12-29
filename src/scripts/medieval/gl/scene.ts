// Connects one section's 2D canvas to the shared engine: sizing, frame timing and the copy.
import { clamp } from '../../../lib/math';
import type { Engine } from './engine';

export interface Frame {
  /** Drawing size in device pixels. */
  width: number;
  height: number;
  aspect: number;
  /** Canvas size in CSS pixels, and device pixels per CSS pixel. */
  cssWidth: number;
  cssHeight: number;
  scale: number;
  /** Seconds since the page opened, and since the last frame. */
  time: number;
  delta: number;
}

export interface SceneOptions {
  /** Draws into the engine; returns false when nothing changed and the last picture can stay. */
  draw: (frame: Frame) => boolean | void;
  /** Draws on top with the 2D context, e.g. labels. */
  overlay?: (ctx: CanvasRenderingContext2D, frame: Frame) => void;
  maxPixelRatio?: number;
}

const DEFAULT_PIXEL_RATIO = 1.6;
const MAX_SIDE_PX = 4096;
/** After this much time in slow frames the scene is drawn at a lower resolution. */
const SLOW_TOTAL_S = 1.2;
const SLOW_FRAME_S = 0.03;
/** A longer gap means that the scene was off screen. */
const PAUSE_S = 1;
const QUALITY_STEP = 0.86;
/** Any lower, and the shaders leave out the drawn stone and wood: they need the pixels. */
const MIN_QUALITY = 0.75;
/** Drawing that takes longer than this rests just as long, so that scrolling and clicks get a turn. */
const HEAVY_DRAW_S = 0.02;

/** Limits drawing to one rectangle, measured from the bottom left. */
export function setView(engine: Engine, x: number, y: number, width: number, height: number): void {
  engine.gl.viewport(x, y, width, height);
  engine.gl.scissor(x, y, width, height);
}

/** Returns the function that draws one frame; the caller runs it while the canvas is on screen. */
export function createScene(
  engine: Engine,
  canvas: HTMLCanvasElement,
  { draw, overlay, maxPixelRatio = DEFAULT_PIXEL_RATIO }: SceneOptions,
): (time: number) => void {
  const { gl } = engine;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas is not available');
  let quality = 1;
  let slowTime = 0;
  let lastTime = 0;
  let restUntil = 0;
  let width = 0;
  let height = 0;

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, maxPixelRatio) * quality;
    const wanted = [canvas.clientWidth * ratio, canvas.clientHeight * ratio] as const;
    const limit = Math.min(1, MAX_SIDE_PX / Math.max(...wanted, 1));
    width = Math.max(2, Math.round(wanted[0] * limit));
    height = Math.max(2, Math.round(wanted[1] * limit));
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
  };
  resize();
  new ResizeObserver(resize).observe(canvas);

  const watchSpeed = (gap: number) => {
    const isSlow = gap > SLOW_FRAME_S && gap < PAUSE_S;
    slowTime = isSlow ? slowTime + gap : Math.max(0, slowTime - gap / 2);
    if (slowTime <= SLOW_TOTAL_S || quality <= MIN_QUALITY) return;
    quality *= QUALITY_STEP;
    slowTime = 0;
    resize();
  };

  return (time) => {
    if (engine.isLost() || !canvas.clientWidth || time < restUntil) return;
    const startedAt = performance.now();
    const gap = time - lastTime;
    lastTime = time;
    watchSpeed(gap);

    if (engine.canvas.width < width || engine.canvas.height < height) {
      engine.canvas.width = Math.max(engine.canvas.width, width);
      engine.canvas.height = Math.max(engine.canvas.height, height);
    }
    gl.enable(gl.SCISSOR_TEST);
    setView(engine, 0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const frame: Frame = {
      width,
      height,
      aspect: width / height,
      cssWidth: canvas.clientWidth,
      cssHeight: canvas.clientHeight,
      scale: width / canvas.clientWidth,
      time,
      delta: clamp(gap, 0.001, 0.05),
    };
    if (draw(frame) === false) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const top = engine.canvas.height - height;
    ctx.drawImage(engine.canvas, 0, top, width, height, 0, 0, width, height);
    overlay?.(ctx, frame);
    const cost = (performance.now() - startedAt) / 1000;
    restUntil = cost > HEAVY_DRAW_S ? time + cost * 2 : 0;
  };
}
