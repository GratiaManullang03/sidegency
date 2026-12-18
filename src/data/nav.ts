// TODO(T1.3): NAV_LINKS, FOOTER_LINKS, NOT_FOUND_LINKS
export const SECTION_IDS = [
  'hero',
  'man',
  'tA',
  'flip',
  'bt',
  'mix',
  'proc',
  'work',
  'team',
  'faq',
  'contact',
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export interface NavLink {
  label: string;
  href: `#${SectionId}`;
}

export const NAV_LINKS: readonly NavLink[] = [];
export const FOOTER_LINKS: readonly NavLink[] = [];
