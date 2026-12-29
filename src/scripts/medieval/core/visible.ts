// Work that only runs while an element is on screen.

const MARGIN = '80px';

/** Calls `frame` with the time in seconds, every frame, while `node` is on or near the screen. */
export function runWhileVisible(node: Element, frame: (time: number) => void): void {
  let request = 0;
  const tick = (time: number) => {
    request = requestAnimationFrame(tick);
    frame(time / 1000);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.at(-1)?.isIntersecting) {
        if (!request) request = requestAnimationFrame(tick);
        return;
      }
      cancelAnimationFrame(request);
      request = 0;
    },
    { rootMargin: MARGIN },
  );
  observer.observe(node);
}

/** Calls `action` the first time `threshold` of `node` is on screen. */
export function onceVisible(node: Element, threshold: number, action: () => void): void {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.at(-1)?.isIntersecting) return;
      observer.disconnect();
      action();
    },
    { threshold },
  );
  observer.observe(node);
}

/** Starts a scene on its canvas and fades it in. */
export function showScene(canvas: HTMLCanvasElement, frame: (time: number) => void): void {
  runWhileVisible(canvas, frame);
  canvas.classList.add('on');
}
