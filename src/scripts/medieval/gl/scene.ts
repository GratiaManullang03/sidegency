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
/** After this many slow frames in a row the scene is drawn at a lower resolution. */
const SLOW_FRAMES = 45;
const SLOW_FRAME_S = 0.03;
const PAUSE_S = 0.2;
const QUALITY_STEP = 0.86;
const MIN_QUALITY = 0.75;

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
  let slowFrames = 0;
  let lastTime = 0;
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
    slowFrames = isSlow ? slowFrames + 1 : Math.max(0, slowFrames - 0.5);
    if (slowFrames <= SLOW_FRAMES || quality <= MIN_QUALITY) return;
    quality *= QUALITY_STEP;
    slowFrames = 0;
    resize();
  };

  return (time) => {
    if (engine.isLost() || !canvas.clientWidth) return;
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
  };
}
