// Frequently asked questions. Source: archive/legacy/index.html 118-124.
import type { SectionHeadingContent } from './types';

export interface FaqItem {
  readonly question: string;
  readonly answer: string;
}

export const FAQ = {
  heading: { tag: 'FAQ', label: 'Straight answers', title: 'Ask away' },
  items: [
    {
      question: 'How do you price?',
      answer:
        'Fixed price per project, agreed before we start. Marketing runs on a monthly retainer, plus commission where creators are involved.',
    },
    {
      question: 'How long does it take?',
      answer:
        'A landing page: 2 to 4 weeks. An MVP: around 6 weeks. A marketplace launch: about a month to go live.',
    },
    {
      question: 'Who owns the code?',
      answer: 'You do. Full handover once the final invoice is paid, repo and docs included.',
    },
    {
      question: 'Indonesian studio, other time zone?',
      answer:
        'We overlap with Europe in the morning and the US East Coast in the evening. Async updates by default, calls when it matters.',
    },
    {
      question: 'International payments and invoices?',
      answer:
        'We invoice in USD or EUR by bank transfer. Clear invoices, no weird fees from our side.',
    },
    {
      question: 'Just Side A or just Side B?',
      answer: 'Yes. Hire one side or both. The mixtapes are bundles, not requirements.',
    },
  ],
} as const satisfies { heading: SectionHeadingContent; items: readonly FaqItem[] };
