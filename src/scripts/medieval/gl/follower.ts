// A number that glides to where the scroll put it.

const SETTLED = 0.0006;
/** Frame rate for which the scenes chose their `ease`. */
const FRAMES_PER_MS = 60 / 1000;

export interface Follower {
  set: (target: number) => void;
  /** Moves closer, by the time since the last call, and returns the new value. */
  step: () => number;
}

export function createFollower(ease: number): Follower {
  let target = 0;
  let value = 0;
  let lastTime = performance.now();
  return {
    set: (next) => {
      target = next;
    },
    step: () => {
      const now = performance.now();
      // the same speed on a 120 Hz screen and on a slow computer
      value += (target - value) * (1 - (1 - ease) ** ((now - lastTime) * FRAMES_PER_MS));
      lastTime = now;
      if (Math.abs(target - value) < SETTLED) value = target;
      return value;
    },
  };
}

/** True when the inputs differ from the last call: a still picture is only drawn again on change. */
export function createChangeCheck(): (...inputs: readonly number[]) => boolean {
  let last = '';
  return (...inputs) => {
    const key = inputs.map((n) => n.toFixed(4)).join();
    if (key === last) return false;
    last = key;
    return true;
  };
}
