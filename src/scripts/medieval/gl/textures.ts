// Downloads and decodes the artwork for WebGL. The URLs come from the page (data/medieval/artwork.ts).
import type { ArtworkUrls } from '../../../data/medieval/artwork';
import { mustGet } from '../../core/dom';

export type { ArtworkUrls, TextureName } from '../../../data/medieval/artwork';

export function readArtwork(): ArtworkUrls {
  // written by our own build, from the same type
  return JSON.parse(mustGet('.world').dataset.artwork ?? '{}') as ArtworkUrls;
}

async function decode(url: string): Promise<ImageBitmap> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  // decoded off the main thread; the engine expects colours multiplied by their opacity
  return createImageBitmap(await response.blob(), { premultiplyAlpha: 'premultiply' });
}

export async function loadPicture([avif, webp]: readonly [string, string]): Promise<ImageBitmap> {
  try {
    return await decode(avif);
  } catch {
    // no AVIF in this browser
    return decode(webp);
  }
}
