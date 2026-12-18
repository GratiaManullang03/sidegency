import type { MotionContext } from '../core/context';

// TODO(T2.1): port initNav from archive/legacy/script.js
export function initNav(_ctx: MotionContext): { closeMenu(): void } {
  return { closeMenu: () => {} };
}
