// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { splitText } from './split-text';

function mount(html: string): HTMLElement {
  document.body.innerHTML = `<h2 id="t">${html}</h2>`;
  const el = document.getElementById('t');
  if (!el) throw new Error('fixture missing');
  return el;
}

const letterCount = (s: string) => [...s.replace(/\s+/g, '')].length;

describe('splitText', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('char mode: one .ch per letter, returned in order', () => {
    const el = mount("Let's  make\n a hit.");
    const chars = splitText(el, 'char');
    expect(chars).toHaveLength(letterCount("Let's make a hit."));
    expect(el.querySelectorAll('.ch')).toHaveLength(chars.length);
    expect(chars.map((c) => c.textContent).join('')).toBe("Let'smakeahit.");
  });

  it('word mode: one .w per word, no .ch', () => {
    const el = mount('We build what sells');
    const words = splitText(el, 'word');
    expect(words.map((w) => w.textContent)).toEqual(['We', 'build', 'what', 'sells']);
    expect(el.querySelector('.ch')).toBeNull();
  });

  it('keeps the whole text readable from a single .sr copy', () => {
    const el = mount('Side <i>A</i>   builds,\n side B sells');
    splitText(el, 'char');
    const sr = el.querySelectorAll(':scope > .sr');
    expect(sr).toHaveLength(1);
    expect(sr[0]?.textContent).toBe('Side A builds, side B sells');
    expect(el.firstElementChild?.classList.contains('sr')).toBe(true);
  });

  it('hides every word span from screen readers', () => {
    const el = mount('Hard physical motion');
    splitText(el, 'char');
    const words = [...el.querySelectorAll('.w')];
    expect(words).toHaveLength(3);
    for (const w of words) expect(w.getAttribute('aria-hidden')).toBe('true');
  });

  it('leaves <i> highlights untouched and walks into other elements', () => {
    const el = mount('one <i>two three</i> <b>four</b>');
    const chars = splitText(el, 'char');
    const highlight = el.querySelector('i');
    expect(highlight?.innerHTML).toBe('two three');
    expect(el.querySelector('b .w')?.textContent).toBe('four');
    expect(chars).toHaveLength(letterCount('one four'));
  });

  it('keeps whitespace as text so words still wrap', () => {
    const el = mount('a b');
    splitText(el, 'word');
    const between = el.querySelector('.w')?.nextSibling;
    expect(between?.nodeType).toBe(Node.TEXT_NODE);
    expect(between?.textContent).toBe(' ');
  });

  it('does not add a second .sr when one exists', () => {
    const el = mount('<span class="sr">Full text</span>Full text');
    splitText(el, 'word');
    expect(el.querySelectorAll('.sr')).toHaveLength(1);
    expect(el.querySelector('.sr')?.textContent).toBe('Full text');
  });
});
