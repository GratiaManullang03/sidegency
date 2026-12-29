// A number that glides to where the scroll put it.

const SETTLED = 0.0006;

export interface Follower {
  set: (target: number) => void;
  /** Moves one frame closer and returns the new value. */
  step: () => number;
}

export function createFollower(ease: number): Follower {
  let target = 0;
  let value = 0;
  return {
    set: (next) => {
      target = next;
    },
    step: () => {
      value += (target - value) * ease;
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
