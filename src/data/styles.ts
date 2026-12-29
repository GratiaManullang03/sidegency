// The two looks of the site. Each one is a complete landing page of its own; visitors switch with
// a plain link, so it works without JavaScript.

export type StyleId = 'cassette' | 'medieval';

/** The style that opens at `/`. Change this one word to swap them; the other moves to `/<id>/`. */
export const DEFAULT_STYLE: StyleId = 'cassette';

export interface SiteStyle {
  readonly id: StyleId;
  /** Route entry, injected by astro.config.mjs. */
  readonly entrypoint: string;
}

export const STYLES = [
  { id: 'cassette', entrypoint: './src/views/cassette.astro' },
  { id: 'medieval', entrypoint: './src/views/medieval.astro' },
] as const satisfies readonly SiteStyle[];

/** URL path of a style, always with a trailing slash. */
export function stylePath(id: StyleId, defaultStyle: StyleId = DEFAULT_STYLE): string {
  return id === defaultStyle ? '/' : `/${id}/`;
}

/** Link in the cassette site that opens the medieval one. The medieval label is in medieval/copy.ts. */
export const TO_MEDIEVAL = {
  label: 'Medieval style',
  /** Starts with the same words as `label`, so voice control finds it. */
  name: 'Medieval style: switch the look of this site',
} as const;
