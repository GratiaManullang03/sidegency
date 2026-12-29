// Artwork used as WebGL textures. Vite gives every file a hashed URL.
import banner1 from '../../../assets/medieval/banner-1.webp?url';
import banner2 from '../../../assets/medieval/banner-2.webp?url';
import castle from '../../../assets/medieval/castle.webp?url';
import cloud1 from '../../../assets/medieval/cloud-1.webp?url';
import cloud2 from '../../../assets/medieval/cloud-2.webp?url';
import cloud3 from '../../../assets/medieval/cloud-3.webp?url';
import dragonBody from '../../../assets/medieval/dragon-body.webp?url';
import dragonWing from '../../../assets/medieval/dragon-wing.webp?url';
import harbour from '../../../assets/medieval/harbour.webp?url';
import mountains from '../../../assets/medieval/mountains.webp?url';
import painting from '../../../assets/medieval/painting.webp?url';
import ship from '../../../assets/medieval/ship.webp?url';
import sky from '../../../assets/medieval/sky.webp?url';
import workshop from '../../../assets/medieval/workshop.webp?url';

export const TEXTURE_URLS = {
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

export type TextureName = keyof typeof TEXTURE_URLS;
