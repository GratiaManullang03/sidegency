// Pictures the 3D scenes use as textures. Imported at build time only: components/medieval/Hero.astro
// writes their URLs into the page.
import banner1 from '../../assets/medieval/banner-1.webp';
import banner2 from '../../assets/medieval/banner-2.webp';
import castle from '../../assets/medieval/castle.webp';
import cloud1 from '../../assets/medieval/cloud-1.webp';
import cloud2 from '../../assets/medieval/cloud-2.webp';
import cloud3 from '../../assets/medieval/cloud-3.webp';
import dragonBody from '../../assets/medieval/dragon-body.webp';
import dragonWing from '../../assets/medieval/dragon-wing.webp';
import harbour from '../../assets/medieval/harbour.webp';
import mountains from '../../assets/medieval/mountains.webp';
import painting from '../../assets/medieval/painting.webp';
import ship from '../../assets/medieval/ship.webp';
import sky from '../../assets/medieval/sky.webp';
import workshop from '../../assets/medieval/workshop.webp';

export const ARTWORK = {
  banner1,
  banner2,
  castle,
  cloud1,
  cloud2,
  cloud3,
  dragonBody,
  dragonWing,
  harbour,
  mountains,
  painting,
  ship,
  sky,
  workshop,
} as const;

export type TextureName = keyof typeof ARTWORK;

/** AVIF first; browsers without it get the WebP. */
export type ArtworkUrls = Readonly<Record<TextureName, readonly [avif: string, webp: string]>>;
