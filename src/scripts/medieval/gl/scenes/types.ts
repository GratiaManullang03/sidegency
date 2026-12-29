import type { Kit } from '../kit';
import type { Pointer } from '../pointer';

export interface SceneTools {
  kit: Kit;
  pointer: Pointer;
}

export type DrawFrame = (time: number) => void;

/** A scene the scroll moves from 0 to 1. */
export interface ScrollScene {
  frame: DrawFrame;
  setProgress: (progress: number) => void;
}
