import { describe, expect, it } from 'vitest';
import {
  curveThrough,
  lookAt,
  multiply,
  perspective,
  project,
  smoothstep,
  unprojectToPlane,
  type Vec2,
} from './math';

describe('camera', () => {
  const camera = multiply(perspective(2, 1.5, 0.1, 100), lookAt([0, 3, 8], [0, 0, 0]));

  it('puts its target in the middle of the screen', () => {
    const [x, y] = project(camera, [0, 0, 0]);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(0);
  });

  it('finds the point on the ground under a screen position', () => {
    const [x, y] = project(camera, [1.2, 0, -2]);
    const [groundX, groundZ] = unprojectToPlane(camera, x, y, 0);
    expect(groundX).toBeCloseTo(1.2, 4);
    expect(groundZ).toBeCloseTo(-2, 4);
  });
});

it('smoothstep stays between 0 and 1', () => {
  expect([-1, 0, 0.5, 1, 2].map((v) => smoothstep(0, 1, v))).toEqual([0, 0, 0.5, 1, 1]);
});

it('a curve passes through its points', () => {
  const points: Vec2[] = [
    [0, 0],
    [1, 2],
    [3, 1],
  ];
  expect(curveThrough(points, 0)).toEqual([0, 0]);
  expect(curveThrough(points, 0.5)).toEqual([1, 2]);
  expect(curveThrough(points, 1)).toEqual([3, 1]);
});
