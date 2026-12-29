// Every room opens as a gothic doorway that rises over the room before it, like the castle gate
// in the hero.
import { BP } from '../../../lib/breakpoints';
import { mix, smoothstep, type Vec2 } from '../../../lib/math';
import { $$ } from '../../core/dom';
import type { MedievalContext } from '../core/context';

const SVG = 'http://www.w3.org/2000/svg';
const CURVE_STEPS = 18;

interface Room {
  el: HTMLElement;
  frame: SVGSVGElement;
  /** Dark outline and the saffron line on top of it. */
  lines: SVGPathElement[];
}

function addFrame(el: HTMLElement): Room {
  const frame = document.createElementNS(SVG, 'svg');
  frame.setAttribute('class', 'arch');
  frame.setAttribute('aria-hidden', 'true');
  const lines = [0, 1].map(() => document.createElementNS(SVG, 'path'));
  frame.append(...lines);
  el.append(frame);
  return { el, frame, lines };
}

/** Points of the arch from its left foot over the tip to its right foot; `q` 0–1 opens it. */
function archPoints(q: number, width: number, screenHeight: number): Vec2[] {
  const startWidth = width < BP.lg ? 0.5 : 0.26;
  const half = (width / 2) * mix(startWidth, 1.03, smoothstep(0.08, 0.78, q));
  const rise = Math.min(half * 1.3, screenHeight * 0.62) * (1 - smoothstep(0.5, 1, q));
  // each side is part of a circle whose centre lies beyond the middle, hence the point
  const beyond = half * 0.55;
  const radius = half + beyond;
  const sweep = Math.acos(beyond / radius);
  const stretch = rise / (radius * Math.sin(sweep));
  const curve = Array.from({ length: CURVE_STEPS + 1 }, (_, i): Vec2 => {
    const angle = (sweep * i) / CURVE_STEPS;
    return [radius * Math.cos(angle) - beyond, rise - radius * Math.sin(angle) * stretch];
  });
  const middle = width / 2;
  return [
    ...curve.map(([x, y]): Vec2 => [middle - x, y]),
    ...curve
      .slice(0, -1)
      .reverse()
      .map(([x, y]): Vec2 => [middle + x, y]),
  ];
}

function openRoom({ el, frame, lines }: Room): void {
  const { top } = el.getBoundingClientRect();
  if (top >= innerHeight || top <= 0) {
    el.style.clipPath = top <= 0 ? 'none' : 'inset(0 0 100% 0)';
    frame.style.display = 'none';
    return;
  }
  const q = 1 - top / innerHeight;
  const points = archPoints(q, el.clientWidth, innerHeight);
  const px = (n: number) => n.toFixed(1);
  const left = px(points[0]?.[0] ?? 0);
  const right = px(points.at(-1)?.[0] ?? 0);
  const corners = points.map(([x, y]) => `${px(x)}px ${px(y)}px`).join();
  el.style.clipPath = `polygon(${left}px 100%, ${corners}, ${right}px 100%)`;

  const foot = px(innerHeight * 1.3);
  const curve = points.map(([x, y]) => `${px(x)} ${px(y)}`).join('L');
  for (const line of lines) line.setAttribute('d', `M${left} ${foot}L${curve}L${right} ${foot}`);
  frame.style.display = '';
  frame.style.opacity = String(1 - smoothstep(0.86, 1, q));
}

export function initRooms({ ScrollTrigger, motion }: MedievalContext): void {
  if (!motion) return;
  const rooms = $$('.room').map(addFrame);
  const update = () => rooms.forEach(openRoom);
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  ScrollTrigger.addEventListener('refresh', update);
  update();
}
