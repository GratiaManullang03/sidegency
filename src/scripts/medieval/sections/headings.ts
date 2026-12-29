// Section headings are set letter by letter, in hard steps like rows on a loom.
import { $$ } from '../../core/dom';
import type { MedievalContext } from '../core/context';
import { splitLetters } from '../core/split';

export function initMedievalHeadings({
  gsap,
  ScrollTrigger,
  language,
  motion,
}: MedievalContext): void {
  if (!motion) return;
  const headings = $$('.rise');
  language.onChange(() => headings.forEach(splitLetters));
  for (const heading of headings) {
    ScrollTrigger.create({
      trigger: heading,
      start: 'top 88%',
      once: true,
      onEnter: () => {
        heading.classList.add('seen');
        gsap.fromTo(
          $$('.ch', heading),
          { clipPath: 'inset(100% -10% -20% -10%)', yPercent: -35 },
          {
            clipPath: 'inset(-20% -10% -20% -10%)',
            yPercent: 0,
            duration: 0.55,
            ease: 'steps(7)',
            stagger: 0.028,
          },
        );
      },
    });
  }
}
