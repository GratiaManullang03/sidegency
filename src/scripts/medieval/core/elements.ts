/** Creates an element with a class and text; text is never parsed as HTML. */
export function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  text?: string,
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

const MAX_PIXEL_RATIO = 2;

/** Device pixels per CSS pixel for 2D drawings, capped so large screens stay fast. */
export const pixelRatio = () => Math.min(devicePixelRatio || 1, MAX_PIXEL_RATIO);

export function get2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas is not available');
  return ctx;
}
