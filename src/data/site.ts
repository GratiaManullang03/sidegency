// Brand identity and contact details. Source: archive/legacy/index.html head + BRAND in script.js.

export type SocialName = 'instagram' | 'linkedin' | 'github';

export interface SocialLink {
  readonly name: SocialName;
  readonly label: string;
  readonly href: string;
}

export const SITE = {
  name: 'SideGency',
  tagline: 'Side A builds it. Side B sells it.',
  title: 'SideGency | Side A builds it. Side B sells it.',
  description:
    'SideGency is a two-person studio from Indonesia. One builds software, one grows brands. Websites, MVPs, AI chatbots, market entry and creator management.',
  ogDescription: 'A two-person studio from Indonesia. One builds, one grows.',
  claudeSearch:
    'SideGency is a two-person studio landing page with a neo-brutalist, cassette-tape theme. Visitors drag a seam between Side A (build websites, MVPs, AI chatbots) and Side B (market entry, creators and KOLs), scroll through services, process, work, team and FAQ, and send a contact form. Bold navy, teal, saffron and sand colours; also known as an agency or company profile site.',
  country: 'Indonesia',
  // PLACEHOLDER: real email from the owner (CODE_PRINCIPLES §21)
  email: 'hello@sidegency.example',
  // PLACEHOLDER: real WhatsApp number from the owner (CODE_PRINCIPLES §21)
  whatsapp: '+62 000 0000 0000',
  // PLACEHOLDER: production domain; must match `site` in astro.config.mjs (CODE_PRINCIPLES §21)
  url: 'https://sidegency.example',
  socials: [
    // PLACEHOLDER: real Instagram URL from the owner (CODE_PRINCIPLES §21)
    { name: 'instagram', label: 'Instagram', href: '#' },
    // PLACEHOLDER: real LinkedIn URL from the owner (CODE_PRINCIPLES §21)
    { name: 'linkedin', label: 'LinkedIn', href: '#' },
    // PLACEHOLDER: real GitHub URL from the owner (CODE_PRINCIPLES §21)
    { name: 'github', label: 'GitHub', href: '#' },
  ],
  locale: 'en',
} as const satisfies { readonly socials: readonly SocialLink[] } & Record<string, unknown>;
