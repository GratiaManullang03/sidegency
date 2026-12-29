// The finished trade map as one picture, for the still version of the page.
import { CITIES, HUB, INDONESIA } from '../../../data/medieval/indonesia';
import type { City } from '../../../data/medieval/types';
import type { Vec2 } from '../../../lib/math';
import { BP } from '../../../lib/breakpoints';
import { MEDIEVAL_THREADS, PALETTE } from '../../../lib/palette';
import { get2d, pixelRatio } from '../core/elements';

/** Cities whose labels still fit next to each other on a phone. */
const COMPACT_LABELS: readonly string[] = [HUB.name, 'Medan', 'Makassar', 'Jayapura'];
/** Rows of open sea above the islands, for the arcs. */
const SKY_ROWS = 6;

const squareOf = ({ lon, lat }: City): Vec2 => [
  (lon - INDONESIA.west) / INDONESIA.step,
  (INDONESIA.north - lat) / INDONESIA.step,
];

export function drawStillMap(canvas: HTMLCanvasElement): void {
  const ctx = get2d(canvas);

  const draw = () => {
    const ratio = pixelRatio();
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    const isCompact = canvas.clientWidth < BP.lg;
    const cell = Math.min(
      canvas.width / INDONESIA.width,
      canvas.height / (INDONESIA.height + SKY_ROWS),
    );
    const left = (canvas.width - INDONESIA.width * cell) / 2;
    const top = canvas.height - INDONESIA.height * cell;
    const at = (city: City): Vec2 => {
      const [x, y] = squareOf(city);
      return [left + x * cell, top + y * cell];
    };

    ctx.fillStyle = PALETTE.bTeal;
    for (let i = 0; i < INDONESIA.land.length; i++) {
      if (INDONESIA.land[i] !== '1') continue;
      const x = left + (i % INDONESIA.width) * cell;
      const y = top + Math.floor(i / INDONESIA.width) * cell;
      ctx.fillRect(x, y, cell * 0.84, cell * 0.84);
    }

    const [hubX, hubY] = at(HUB);
    ctx.strokeStyle = MEDIEVAL_THREADS.route;
    ctx.lineWidth = Math.max(1.5 * ratio, cell * 0.28);
    ctx.setLineDash([cell * 0.9, cell * 0.7]);
    for (const city of CITIES) {
      const [x, y] = at(city);
      ctx.beginPath();
      ctx.moveTo(hubX, hubY);
      ctx.quadraticCurveTo((hubX + x) / 2, Math.min(hubY, y) - 7 * cell, x, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const fontSize = (isCompact ? 13 : 15) * ratio;
    ctx.font = `650 ${fontSize}px "Schibsted Grotesk", sans-serif`;
    ctx.textBaseline = 'middle';
    for (const city of [...CITIES, HUB]) {
      const [x, y] = at(city);
      const isHub = city.name === HUB.name;
      const half = Math.max(cell * 0.6, 3 * ratio) * (isHub ? 1.5 : 1);
      ctx.fillStyle = isHub ? PALETTE.bTerracotta : PALETTE.bCharcoal;
      ctx.fillRect(x - half, y - half, half * 2, half * 2);
      if (isCompact && !COMPACT_LABELS.includes(city.name)) continue;
      const pad = 5 * ratio;
      const width = ctx.measureText(city.name).width + pad * 2;
      const height = fontSize * 1.6;
      // stay inside the canvas on the right; the hub's label drops below its neighbours
      const labelX = Math.min(x + half + pad, canvas.width - width);
      const labelY = isHub ? y + half + pad : y - height / 2;
      ctx.fillStyle = PALETTE.bSand;
      ctx.fillRect(labelX, labelY, width, height);
      ctx.fillStyle = PALETTE.bCharcoal;
      ctx.fillText(city.name, labelX + pad, labelY + height / 2 + ratio);
    }
  };

  new ResizeObserver(draw).observe(canvas);
  void document.fonts.ready.then(draw);
}
