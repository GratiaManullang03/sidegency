// Manifesto section. Source: archive/legacy/index.html 69-71.
import type { RichText } from './types';

export const MANIFESTO = {
  /** Oversized decorative text behind the statement. */
  ghost: 'Two sides',
  seal: {
    /** Runs around the rotating seal on an SVG textPath. */
    ring: 'Open for projects · Side A + Side B · Indonesia ·',
    core: 'A|B',
  },
  /** `#mp`; `highlight` segments render as `<mark class="hl">`. */
  statement: [
    { text: 'Two people. One writes ' },
    { text: 'code', emphasis: 'highlight' },
    { text: '. One makes ' },
    { text: 'deals', emphasis: 'highlight' },
    { text: '. That is the whole agency.' },
  ],
} as const satisfies {
  ghost: string;
  seal: { ring: string; core: string };
  statement: RichText;
};
