import { describe, expect, it } from 'vitest';
import { COPY } from '../data/medieval/copy';
import {
  findLetterProblem,
  letterMailto,
  letterWhatsapp,
  writeLetter,
  type Letter,
} from './letter';

const LETTER: Letter = {
  name: 'Ana & Co',
  from: 'Lisbon',
  topic: 'something else',
  message: 'Line one\nLine {two}',
  email: 'ana@studio.test',
};

describe('findLetterProblem', () => {
  it('reports the first missing field', () => {
    expect(findLetterProblem({ ...LETTER, name: ' ', message: '' })?.field).toBe('name');
    expect(findLetterProblem({ ...LETTER, message: '' })?.field).toBe('message');
    expect(findLetterProblem({ ...LETTER, email: 'ana@studio' })?.field).toBe('email');
    expect(findLetterProblem(LETTER)).toBeNull();
  });
});

describe.each(['en', 'id'] as const)('letter in %s', (lang) => {
  const copy = COPY[lang];

  it('holds everything the visitor wrote', () => {
    const text = writeLetter(LETTER, copy);
    for (const value of Object.values(LETTER)) expect(text).toContain(value);
  });

  it('leaves out the place when it is empty', () => {
    expect(writeLetter({ ...LETTER, from: '' }, copy)).not.toMatch(/\{\w+\}(?<!\{two\})/);
  });

  it('survives the trip through a link', () => {
    const text = writeLetter(LETTER, copy);
    const mail = new URL(letterMailto(LETTER, copy, 'us@studio.test'));
    expect(mail.searchParams.get('body')).toBe(text);
    expect(new URL(letterWhatsapp(LETTER, copy, '628')).searchParams.get('text')).toBe(text);
  });
});
