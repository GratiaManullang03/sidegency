// Pointer position from -1 to 1 across the window, eased so cameras drift instead of jumping.

const EASE = 0.04;

export interface Pointer {
  readonly x: number;
  readonly y: number;
  /** Call once per frame. */
  ease: () => void;
}

export function createPointer(ease = EASE): Pointer {
  let targetX = 0;
  let targetY = 0;
  let x = 0;
  let y = 0;
  addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      targetX = (event.clientX / innerWidth) * 2 - 1;
      targetY = (event.clientY / innerHeight) * 2 - 1;
    },
    { passive: true },
  );
  return {
    get x() {
      return x;
    },
    get y() {
      return y;
    },
    ease: () => {
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
    },
  };
}
