import { describe, expect, it } from 'vitest';
import { SEAM_MAX_PCT, SEAM_MIN_PCT, clampSeam, seamValueText } from './seam';

describe('clampSeam', () => {
  it('keeps values inside 4–96', () => {
    expect(clampSeam(-20)).toBe(SEAM_MIN_PCT);
    expect(clampSeam(0)).toBe(4);
    expect(clampSeam(50)).toBe(50);
    expect(clampSeam(96)).toBe(96);
    expect(clampSeam(140)).toBe(SEAM_MAX_PCT);
  });

  it('keeps fractional positions from dragging', () => {
    expect(clampSeam(37.25)).toBe(37.25);
  });
});

describe('seamValueText', () => {
  it('leans to Side A above 55', () => {
    expect(seamValueText(56)).toBe('Mostly Side A');
    expect(seamValueText(96)).toBe('Mostly Side A');
  });

  it('leans to Side B below 45', () => {
    expect(seamValueText(44)).toBe('Mostly Side B');
    expect(seamValueText(4)).toBe('Mostly Side B');
  });

  it('is even between 45 and 55 inclusive', () => {
    expect(seamValueText(45)).toBe('Half Side A, half Side B');
    expect(seamValueText(50)).toBe('Half Side A, half Side B');
    expect(seamValueText(55)).toBe('Half Side A, half Side B');
  });
});
