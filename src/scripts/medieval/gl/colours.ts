// The brand palette as 0–1 RGB for shaders. The GLSL side has the same values in
// shaders/lib/noise.glsl.
import { PALETTE } from '../../../lib/palette';
import type { Vec3, Vec4 } from '../../../lib/math';

function toRgb(hex: string): Vec3 {
  const value = Number.parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

export const SAND = toRgb(PALETTE.bSand);
export const SAFFRON = toRgb(PALETTE.bSaffron);
export const TERRACOTTA = toRgb(PALETTE.bTerracotta);
export const SMOKE: Vec3 = [0.12, 0.22, 0.23];

/** Tint for a cut-out: colour plus how strongly it covers the artwork. */
export const tint = ([r, g, b]: Vec3, amount: number): Vec4 => [r, g, b, amount];
export const NO_TINT: Vec4 = [0, 0, 0, 0];
