// Shapes shared by the medieval data modules.

export type Lang = 'en' | 'id';

/** A picture made of square stitches: one character per stitch, a space means bare cloth. */
export interface StitchGrid {
  readonly width: number;
  readonly height: number;
  readonly stitches: string;
}

export interface LandGrid {
  readonly width: number;
  readonly height: number;
  readonly west: number;
  readonly north: number;
  readonly step: number;
  readonly land: string;
}

export interface City {
  readonly name: string;
  readonly lon: number;
  readonly lat: number;
}
