// Section ids of the medieval page and the links that point at them.
import type { CopyKey } from './copy';

export const MEDIEVAL_SECTION_IDS = [
  'home',
  'services',
  'digital',
  'websites',
  'apps',
  'assistants',
  'marketing',
  'bundles',
  'contact',
] as const;

export type MedievalSectionId = (typeof MEDIEVAL_SECTION_IDS)[number];

export interface MedievalLink {
  readonly href: `#${MedievalSectionId}`;
  readonly label: CopyKey;
}

export const MEDIEVAL_NAV = [
  { href: '#digital', label: 'navDigital' },
  { href: '#marketing', label: 'navMarketing' },
  { href: '#bundles', label: 'navBundles' },
  { href: '#contact', label: 'navContact' },
] as const satisfies readonly MedievalLink[];

export interface NumberedLink extends MedievalLink {
  readonly numeral: string;
}

export const GRATIA_SERVICES = [
  { numeral: 'I', href: '#websites', label: 'serviceWebsites' },
  { numeral: 'II', href: '#apps', label: 'serviceApps' },
  { numeral: 'III', href: '#assistants', label: 'serviceAssistants' },
] as const satisfies readonly NumberedLink[];

export const PIERE_SERVICES = [
  { numeral: 'IV', href: '#marketing', label: 'serviceSelling' },
  { numeral: 'V', href: '#marketing', label: 'serviceCreators' },
] as const satisfies readonly NumberedLink[];

export const MEDIEVAL_META = {
  title: 'SideGency | Animated websites and Indonesian market entry',
  description:
    'SideGency is two people in Indonesia. Gratia builds animated websites, products and AI assistants. Piere helps foreign brands sell to Indonesian shoppers.',
  ogDescription: 'Websites that move. Brands that land in Indonesia.',
  claudeSearch:
    'SideGency is a two-person studio landing page with an animated medieval theme: a walk to a castle guarded by a dragon, a pixel tapestry that turns into a painting, ships sailing to a map of Indonesia, and a contact letter at the castle gate. Services: animated websites, MVPs and web apps, AI chatbots, selling in Indonesia, creators and KOLs. In English and Indonesian.',
} as const;
