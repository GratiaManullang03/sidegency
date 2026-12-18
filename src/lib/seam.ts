// Hero seam between Side A and Side B, as a percentage of the hero width.
export const SEAM_MIN_PCT = 4;
export const SEAM_MAX_PCT = 96;
export const SEAM_KEY_STEP_PCT = 6;

/** Past these the seam reads as leaning to one side. */
const SEAM_MOSTLY_A_PCT = 55;
const SEAM_MOSTLY_B_PCT = 45;

export function clampSeam(v: number): number {
  return Math.min(SEAM_MAX_PCT, Math.max(SEAM_MIN_PCT, v));
}

/** `aria-valuetext` for the knob slider. */
export function seamValueText(v: number): string {
  if (v > SEAM_MOSTLY_A_PCT) return 'Mostly Side A';
  if (v < SEAM_MOSTLY_B_PCT) return 'Mostly Side B';
  return 'Half Side A, half Side B';
}
