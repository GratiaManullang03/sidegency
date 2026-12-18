// Four-step process. Source: archive/legacy/index.html 100-105.
import type { SectionHeadingContent } from './types';

export interface ProcessStep {
  /** Step number; rendered as `01` with `padCounter(n, 2)` and counted up by the script. */
  readonly n: number;
  readonly title: string;
  readonly body: string;
}

export const PROCESS = {
  heading: { tag: 'PROCESS', label: 'Four steps', title: 'Press play' },
  steps: [
    {
      n: 1,
      title: 'Brief',
      body: "A 30-minute call. You tell us the goal, we tell you what's realistic.",
    },
    {
      n: 2,
      title: 'Plan & Build',
      body: 'One page of scope, a fixed timeline, weekly demos. No surprise invoices.',
    },
    { n: 3, title: 'Ship', body: 'We launch it, test it on real phones, and hand over the keys.' },
    {
      n: 4,
      title: 'Grow',
      body: 'Listings, creators, ads. Side B takes the wheel and reports in plain numbers.',
    },
  ],
} as const satisfies { heading: SectionHeadingContent; steps: readonly ProcessStep[] };
