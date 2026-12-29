/** Scroll progress of a section, kept until its scene has loaded and can take over. */
export interface Progress {
  readonly value: number;
  set: (value: number) => void;
  attach: (apply: (value: number) => void) => void;
}

export function createProgress(): Progress {
  let value = 0;
  let apply: ((value: number) => void) | null = null;
  return {
    get value() {
      return value;
    },
    set: (next) => {
      value = next;
      apply?.(next);
    },
    attach: (target) => {
      apply = target;
      target(value);
    },
  };
}
