// Prepares the 3D scenes one by one, in page order, while the visitor is still in the hero.
import type { SceneTools } from '../gl/scenes/types';

type LoadScene = (tools: SceneTools) => void | Promise<void>;

export interface SceneQueue {
  add: (name: string, load: LoadScene) => void;
  start: (tools: SceneTools) => Promise<void>;
}

const IDLE_TIMEOUT_MS = 300;

/** Safari has no requestIdleCallback. */
const whenIdle = () =>
  new Promise<void>((resolve) => {
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => resolve(), { timeout: IDLE_TIMEOUT_MS });
    } else {
      setTimeout(resolve, IDLE_TIMEOUT_MS);
    }
  });

export function createSceneQueue(): SceneQueue {
  const waiting: { name: string; load: LoadScene }[] = [];
  return {
    add: (name, load) => {
      waiting.push({ name, load });
    },
    start: async (tools) => {
      for (const { name, load } of waiting) {
        await whenIdle();
        try {
          await load(tools);
        } catch (error) {
          // the section keeps its text and background colour
          if (import.meta.env.DEV) console.error(`[medieval] scene "${name}":`, error);
        }
      }
    },
  };
}
