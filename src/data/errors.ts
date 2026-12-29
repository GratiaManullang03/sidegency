// Copy of the cassette error pages. The medieval ones are in medieval/errors.ts. Nav links live in
// nav.ts (ERROR_LINKS). Source of the 404 copy: archive/legacy/404.html.
import { SITE } from './site';

/** Every code has a page in both styles. Which ones a host shows by itself: README, "Error pages". */
export const ERROR_CODES = ['403', '404', '500', '503'] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

/** Where the main button leads: to the landing page, or to the same address once more. */
export type ErrorAction = 'home' | 'retry';

export interface CassetteError {
  readonly text: string;
  readonly lead: string;
  readonly action: ErrorAction;
  /** Decorative cassette on the Side B panel. */
  readonly tape: { readonly title: string; readonly subtitle: string };
}

export const errorTitle = (code: ErrorCode) => `${code} | ${SITE.name}`;

export const ERROR_LABELS = {
  tag: (code: ErrorCode) => `ERROR ${code}`,
  home: 'Rewind to start',
  retry: 'Press play again',
  report: 'Tell us what broke',
  tapeFooter: [SITE.name, '60 min'],
} as const;

export const ERRORS = {
  '403': {
    text: 'Tape locked',
    lead: 'This tape is not for the public. Rewind and pick another side.',
    action: 'home',
    tape: { title: 'Side X', subtitle: 'do not play' },
  },
  '404': {
    text: 'Track not found',
    lead: "This track isn't on the tape. Rewind and pick another side.",
    action: 'home',
    tape: { title: 'Side C', subtitle: 'does not exist' },
  },
  '500': {
    text: 'Tape jammed',
    lead: 'The tape got stuck on our side, not yours. Give it a minute and press play again.',
    action: 'retry',
    tape: { title: 'Jammed', subtitle: 'our fault' },
  },
  '503': {
    text: 'Changing the tape',
    lead: "We're changing the tape. The site will be back shortly.",
    action: 'retry',
    tape: { title: 'Pause', subtitle: 'back soon' },
  },
} as const satisfies Record<ErrorCode, CassetteError>;

/**
 * The code an error page is for, read from its route (`/404`, `/medieval/404`). Not from the address:
 * `astro dev` shows the 404 page at the address that was not found.
 */
export function errorCodeOf(route: string): ErrorCode {
  const code = ERROR_CODES.find((c) => route.split('/').includes(c));
  if (!code) throw new Error(`No error page for ${route}`);
  return code;
}
