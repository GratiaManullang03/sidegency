// Rules of the medieval contact letter, kept free of the DOM so they can be unit tested.
import type { Copy, CopyKey } from '../data/medieval/copy';
import { fill } from './template';

export interface Letter {
  name: string;
  from: string;
  topic: string;
  message: string;
  email: string;
}

export interface LetterProblem {
  field: 'name' | 'message' | 'email';
  /** Copy key of the message to show. */
  message: CopyKey;
}

// as loose as the cassette form (lib/contact.ts): the reply decides whether it is real
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

/** The first thing to fix, in reading order, or null when the letter can go out. */
export function findLetterProblem(letter: Letter): LetterProblem | null {
  if (!letter.name.trim()) return { field: 'name', message: 'letterNoName' };
  if (!letter.message.trim()) return { field: 'message', message: 'letterNoMessage' };
  if (!EMAIL_PATTERN.test(letter.email.trim())) return { field: 'email', message: 'letterNoEmail' };
  return null;
}

export function writeLetter(letter: Letter, copy: Copy): string {
  const origin = letter.from ? fill(copy.letterOrigin, { from: letter.from }) : '';
  return fill(copy.letterBody, { ...letter, origin });
}

export function letterMailto(letter: Letter, copy: Copy, email: string): string {
  const subject = encodeURIComponent(fill(copy.letterSubject, { topic: letter.topic }));
  return `mailto:${email}?subject=${subject}&body=${encodeURIComponent(writeLetter(letter, copy))}`;
}

export function letterWhatsapp(letter: Letter, copy: Copy, digits: string): string {
  return `https://wa.me/${digits}?text=${encodeURIComponent(writeLetter(letter, copy))}`;
}
