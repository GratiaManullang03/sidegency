// Prepares each 3D scene shortly before the visitor reaches it, one at a time and between frames,
// so nobody downloads the artwork of a section they never see.
import type { SceneTools } from '../gl/scenes/types';
import { whenIdle } from './idle';

type LoadScene = (tools: SceneTools) => void | Promise<void>;

interface QueuedScene {
  name: string;
  section: Element;
  load: LoadScene;
}

export interface SceneQueue {
  /** `load` runs once `section` is a few screens away. */
  add: (name: string, section: Element, load: LoadScene) => void;
  start: (tools: SceneTools) => void;
}

/** How far ahead scenes load, in % of the screen height. */
const AHEAD = 250;

export function createSceneQueue(): SceneQueue {
  const scenes: QueuedScene[] = [];
  const due: QueuedScene[] = [];
  let isBusy = false;

  const work = async (tools: SceneTools) => {
    if (isBusy) return;
    isBusy = true;
    // the newest first: after a jump through the page that is where the visitor is
    for (let scene = due.pop(); scene; scene = due.pop()) {
      await whenIdle();
      try {
        await scene.load(tools);
      } catch (error) {
        // the section keeps its text and background colour
        if (import.meta.env.DEV) console.error(`[medieval] scene "${scene.name}":`, error);
      }
    }
    isBusy = false;
  };

  return {
    add: (name, section, load) => {
      scenes.push({ name, section, load });
    },
    start: (tools) => {
      const observer = new IntersectionObserver(
        (entries) => {
          const near = new Set(entries.filter((e) => e.isIntersecting).map((e) => e.target));
          // reversed, because `due` is emptied from its end
          for (const scene of scenes.filter(({ section }) => near.has(section)).reverse()) {
            due.push(scene);
          }
          for (const section of near) observer.unobserve(section);
          void work(tools);
        },
        { rootMargin: `${AHEAD}% 0px` },
      );
      for (const { section } of scenes) observer.observe(section);
    },
  };
}
