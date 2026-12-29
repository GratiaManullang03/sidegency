// A needle follows the pointer and leaves a running stitch that fades.
import { MQ } from '../../../lib/breakpoints';
import { PALETTE } from '../../../lib/palette';
import type { MedievalContext } from '../core/context';
import { get2d, make, pixelRatio } from '../core/elements';

const FADE_MS = 650;
const STITCH = [8, 5];
const STITCH_LENGTH = 13;
const MIN_STEP_PX = 3;

interface Point {
  x: number;
  y: number;
  time: number;
  /** Length of the thread up to this point, so the stitches do not jump. */
  length: number;
}

/** A thread that shows up on the ground of the room under the pointer. */
function threadColour(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null;
  const room = target.closest<HTMLElement>('[data-ground]');
  if (!room) return null;
  if (room.dataset.ground === 'saffron') return PALETTE.bTeal;
  const isLight = room.dataset.tone === 'light' && room.id !== 'services';
  return isLight || room.querySelector('.stage.in') ? PALETTE.bTerracotta : PALETTE.bSaffron;
}

export function initNeedle({ motion }: MedievalContext): void {
  if (!motion || !matchMedia(MQ.fine).matches) return;
  const canvas = make('canvas', 'needle');
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = get2d(canvas);
  let points: Point[] = [];
  let isDrawing = false;
  let colour: string = PALETTE.bSaffron;

  const resize = () => {
    canvas.width = innerWidth * pixelRatio();
    canvas.height = innerHeight * pixelRatio();
  };
  resize();
  addEventListener('resize', resize);

  const draw = () => {
    const now = performance.now();
    points = points.filter((point) => now - point.time < FADE_MS);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (points.length < 2) {
      isDrawing = false;
      return;
    }
    ctx.scale(pixelRatio(), pixelRatio());
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = colour;
    ctx.setLineDash(STITCH);
    points.reduce((from, to) => {
      ctx.globalAlpha = 1 - (now - to.time) / FADE_MS;
      ctx.lineDashOffset = from.length % STITCH_LENGTH;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      return to;
    });
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  };

  addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      colour = threadColour(event.target) ?? colour;
      const last = points.at(-1);
      const step = last ? Math.hypot(event.clientX - last.x, event.clientY - last.y) : 0;
      if (last && step < MIN_STEP_PX) return;
      points.push({
        x: event.clientX,
        y: event.clientY,
        time: performance.now(),
        length: (last?.length ?? 0) + step,
      });
      if (isDrawing) return;
      isDrawing = true;
      requestAnimationFrame(draw);
    },
    { passive: true },
  );
}
