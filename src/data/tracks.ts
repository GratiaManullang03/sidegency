// TODO(T1.3): A1-A3 (owner T2.3) and B1-B2 (owner T2.4) content
export type TrackId = 'A1' | 'A2' | 'A3' | 'B1' | 'B2';

export interface Track {
  id: TrackId;
}

export const TRACKS: readonly Track[] = [];
