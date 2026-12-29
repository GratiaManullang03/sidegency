// The two looks of the site. Each one is a complete landing page of its own, with its own error pages.
//
// Visitors see one address for both: `/`. The default style is the file that lives there. The other
// style is a separate file at `/<id>/`; StyleMemory.astro remembers the visitor's choice, opens
// that file and puts the public address back in the address bar.

import type { ErrorCode } from './errors';

export type StyleId = 'cassette' | 'medieval';

/** The style a new visitor sees. Change this one word to swap them. */
export const DEFAULT_STYLE: StyleId = 'cassette';

/** Query parameter that asks for a style: `/?style=medieval`. Also handy in ads and messages. */
export const STYLE_PARAM = 'style';

export interface SiteStyle {
  readonly id: StyleId;
  /** Route entries, injected by astro.config.mjs. */
  readonly home: string;
  /** Rendered once for every code in errors.ts. */
  readonly error: string;
}

export const STYLES = [
  {
    id: 'cassette',
    home: './src/views/cassette.astro',
    error: './src/views/cassette-error.astro',
  },
  {
    id: 'medieval',
    home: './src/views/medieval.astro',
    error: './src/views/medieval-error.astro',
  },
] as const satisfies readonly SiteStyle[];

/** Path of a style's landing page file, always with a trailing slash. */
export function stylePath(id: StyleId, defaultStyle: StyleId = DEFAULT_STYLE): string {
  return id === defaultStyle ? '/' : `/${id}/`;
}

/** Path of a style's error page file. Hosts serve `/404` for every unknown address. */
export function errorPath(
  code: ErrorCode,
  id: StyleId,
  defaultStyle: StyleId = DEFAULT_STYLE,
): string {
  return id === defaultStyle ? `/${code}` : `/${id}/${code}/`;
}

/** Link that switches the landing page to a style. Works without JavaScript too. */
export function switchHref(id: StyleId, defaultStyle: StyleId = DEFAULT_STYLE): string {
  // `/` alone would open the remembered style again, so the default one has to be asked for
  return id === defaultStyle ? `/?${STYLE_PARAM}=${id}` : stylePath(id, defaultStyle);
}

/**
 * Link that switches an error page to a style. Without JavaScript it opens the other file;
 * keepAddress() in scripts/core/style-link.ts makes it stay at the address that failed.
 */
export function switchErrorHref(code: ErrorCode, id: StyleId): string {
  return `${errorPath(code, id)}?${STYLE_PARAM}=${id}`;
}

/** Button in the cassette site that opens the medieval one. The other way: medieval/copy.ts. */
export const TO_MEDIEVAL = {
  label: 'Medieval style',
  /** Where the nav is short of room. */
  short: 'Medieval',
  /** Starts with the same words as `label`, so voice control finds it. */
  name: 'Medieval style: switch the look of this site',
} as const;
