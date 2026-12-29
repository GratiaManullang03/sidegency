// Section IDs and every link set that points at them. Source: archive/legacy/index.html 29-34,
// 139 (footer) and 404.html 24-26.
import { SITE } from './site';
import { stylePath } from './styles';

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

/** Link from another page (error pages) back into a section of the cassette homepage. */
export interface PageLink {
  label: string;
  href: `${string}#${SectionId}`;
}

/** Top nav and mobile menu, in legacy order. */
export const NAV_LINKS = [
  { label: 'Services', href: '#tA' },
  { label: 'Mixtapes', href: '#mix' },
  { label: 'Process', href: '#proc' },
  { label: 'Work', href: '#work' },
  { label: 'Team', href: '#team' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
] as const satisfies readonly NavLink[];

export const FOOTER_LINKS = [
  { label: 'Services', href: '#tA' },
  { label: 'Mixtapes', href: '#mix' },
  { label: 'Work', href: '#work' },
  { label: 'Contact', href: '#contact' },
] as const satisfies readonly NavLink[];

/** Compact nav on the 404 page. */
export const ERROR_LINKS = [
  { label: 'Services', href: `${stylePath('cassette')}#tA` },
  { label: 'Work', href: `${stylePath('cassette')}#work` },
  { label: 'Contact', href: `${stylePath('cassette')}#contact` },
] as const satisfies readonly PageLink[];

/** "Start a project" button in the nav; their nav prefixes the href with the page's path. */
export const NAV_CTA = { label: 'Start a project', href: '#contact' } as const satisfies NavLink;

export const NAV = {
  /** aria-label of the logo link. */
  homeLabel: `${SITE.name} home`,
  sideSwitch: {
    groupLabel: 'Jump to side',
    sides: [
      { id: 'goA', label: 'A', href: '#hero' },
      { id: 'goB', label: 'B', href: '#bt' },
    ],
  },
  burgerLabel: 'Open menu',
} as const satisfies {
  homeLabel: string;
  sideSwitch: {
    groupLabel: string;
    sides: readonly { id: 'goA' | 'goB'; label: string; href: NavLink['href'] }[];
  };
  burgerLabel: string;
};
