import { $$ } from './dom';

export type SplitMode = 'word' | 'char';

function wordSpan(word: string, mode: SplitMode): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = 'w';
  span.setAttribute('aria-hidden', 'true');
  if (mode === 'word') {
    span.textContent = word;
    return span;
  }
  for (const letter of word) {
    const ch = document.createElement('span');
    ch.className = 'ch';
    ch.textContent = letter;
    span.append(ch);
  }
  return span;
}

function splitTextNode(node: Text, mode: SplitMode): void {
  const fragment = document.createDocumentFragment();
  for (const part of (node.textContent ?? '').split(/(\s+)/)) {
    // whitespace stays a plain text node so words keep wrapping naturally
    fragment.append(part.trim() ? wordSpan(part, mode) : part);
  }
  node.replaceWith(fragment);
}

function walk(parent: Node, mode: SplitMode): void {
  for (const child of [...parent.childNodes]) {
    if (child instanceof Text) {
      splitTextNode(child, mode);
      continue;
    }
    // <i> highlights animate as one piece and .sr is the screen-reader copy: leave both whole
    if (child instanceof Element && child.tagName !== 'I' && !child.classList.contains('sr')) {
      walk(child, mode);
    }
  }
}

/**
 * Wrap every word of `el` in a `.w` span, and in `char` mode every letter in a `.ch` span.
 * Returns the spans to animate (`.ch` in char mode, `.w` otherwise).
 */
export function splitText(el: HTMLElement, mode: SplitMode): HTMLElement[] {
  const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
  walk(el, mode);
  // letter spans are aria-hidden; one visually hidden copy keeps the text whole for screen readers
  if (!el.querySelector(':scope > .sr')) {
    const sr = document.createElement('span');
    sr.className = 'sr';
    sr.textContent = text;
    el.prepend(sr);
  }
  return $$(mode === 'char' ? '.ch' : '.w', el);
}
