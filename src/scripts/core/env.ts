import { MQ } from '../../lib/breakpoints';

export function isReducedMotion(): boolean {
  return matchMedia(MQ.reducedMotion).matches;
}

export function isFinePointer(): boolean {
  return matchMedia(MQ.fine).matches;
}
