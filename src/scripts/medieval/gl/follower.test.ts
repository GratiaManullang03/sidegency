import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createFollower } from './follower';

beforeEach(() => vi.useFakeTimers({ toFake: ['performance'] }));
afterEach(() => vi.useRealTimers());

function valueAfter(ms: number, framesPerSecond: number): number {
  const follower = createFollower(0.12);
  follower.set(1);
  let value = 0;
  for (let i = 0; i < (ms / 1000) * framesPerSecond; i++) {
    vi.advanceTimersByTime(1000 / framesPerSecond);
    value = follower.step();
  }
  return value;
}

test('glides at the same speed on every screen', () => {
  const usual = valueAfter(200, 60);
  expect(usual).toBeGreaterThan(0.7);
  expect(usual).toBeLessThan(0.9);
  expect(valueAfter(200, 120)).toBeCloseTo(usual, 2);
  expect(valueAfter(200, 10)).toBeCloseTo(usual, 2);
});

test('arrives', () => {
  expect(valueAfter(2000, 60)).toBe(1);
});
