// 404 page copy. Source: archive/legacy/404.html. Nav links live in nav.ts (NOT_FOUND_LINKS).
import { SITE } from './site';
import { stylePath } from './styles';

export const NOT_FOUND = {
  title: `404 | ${SITE.name}`,
  eyebrow: { tag: 'ERROR 404', text: 'Track not found' },
  code: '404',
  lead: "This track isn't on the tape. Rewind and pick another side.",
  actions: {
    rewind: { label: 'Rewind to start', href: stylePath('cassette') },
    report: { label: 'Tell us what broke', href: `${stylePath('cassette')}#contact` },
  },
  /** Decorative cassette on the Side B panel. */
  tape: {
    title: 'Side C',
    subtitle: 'does not exist',
    footer: [SITE.name, '60 min'],
  },
} as const satisfies {
  title: string;
  eyebrow: { tag: string; text: string };
  code: string;
  lead: string;
  actions: Record<'rewind' | 'report', { label: string; href: string }>;
  tape: { title: string; subtitle: string; footer: readonly string[] };
};
