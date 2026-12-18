// The two sides. Source: archive/legacy/index.html 113-116.
import type { Side } from './types';

export interface TeamMember {
  readonly side: Side;
  /** Tag text, e.g. `SIDE A`. */
  readonly tag: string;
  /** Verb next to the tag. */
  readonly role: string;
  readonly name: string;
  readonly bio: string;
}

export const TEAM = {
  /** Legacy has only a title here, no tag or label line. */
  heading: { title: 'The two sides' },
  // PLACEHOLDER: team names and copy from the legacy site, confirm with the owner (CODE_PRINCIPLES §21)
  members: [
    {
      side: 'A',
      tag: 'SIDE A',
      role: 'Builds',
      name: 'Gratia',
      bio: 'Builds the software: sites, apps and bots. If it runs in a browser, she ships it.',
    },
    {
      side: 'B',
      tag: 'SIDE B',
      role: 'Grows',
      name: 'Piere',
      bio: 'Grows the brand: marketplaces, creators and deals. If it needs a yes, he gets it.',
    },
  ],
} as const satisfies { heading: { title: string }; members: readonly TeamMember[] };
