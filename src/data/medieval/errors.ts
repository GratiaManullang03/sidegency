// Copy keys of the medieval error pages; the texts are in copy.ts. Each code has its own picture,
// chosen in views/medieval-error.astro.
import type { ErrorCode } from '../errors';
import type { CopyKey } from './copy';

export const MEDIEVAL_ERRORS = {
  '403': { title: 'error403Title', lead: 'error403Lead' },
  '404': { title: 'error404Title', lead: 'error404Lead' },
  '500': { title: 'error500Title', lead: 'error500Lead' },
  '503': { title: 'error503Title', lead: 'error503Lead' },
} as const satisfies Record<ErrorCode, { title: CopyKey; lead: CopyKey }>;
