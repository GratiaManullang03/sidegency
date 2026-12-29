// Splits text into spans for the letter and word animations.
import { make } from './elements';

const wordsOf = (el: HTMLElement) => (el.textContent ?? '').trim().split(/\s+/);

/** One `.w` span per word, in a wrapper that keeps the line breaking natural. */
export function splitWords(el: HTMLElement): void {
  const box = make('span');
  wordsOf(el).forEach((word, i) => {
    if (i) box.append(' ');
    box.append(make('span', 'w', word));
  });
  el.replaceChildren(box);
}

/** One `.ch` span per letter for the eye, and the whole text once for screen readers. */
export function splitLetters(el: HTMLElement): void {
  const words = wordsOf(el);
  const box = make('span');
  box.setAttribute('aria-hidden', 'true');
  words.forEach((word, i) => {
    if (i) box.append(' ');
    const wrapper = make('span', 'w');
    for (const letter of word) wrapper.append(make('span', 'ch', letter));
    box.append(wrapper);
  });
  el.replaceChildren(make('span', 'sr', words.join(' ')), box);
}
