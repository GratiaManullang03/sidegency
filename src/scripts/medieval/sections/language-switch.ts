import { $$ } from '../../core/dom';
import type { MedievalContext } from '../core/context';

export function initLanguageSwitch({ language }: Pick<MedievalContext, 'language'>): void {
  const buttons = $$<HTMLButtonElement>('[data-lang]');
  for (const button of buttons) {
    button.addEventListener('click', () =>
      language.choose(button.dataset.lang === 'id' ? 'id' : 'en'),
    );
  }
  language.onChange(() => {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === language.lang));
    }
  });
}
