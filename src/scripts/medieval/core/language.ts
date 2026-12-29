// English and Indonesian on one page. The markup is English; elements with `data-i` (text) and
// `data-ip` (placeholder), `data-il` (aria-label) name the copy key to show in the current language.
import { COPY, type Copy, type CopyKey } from '../../../data/medieval/copy';
import type { Lang } from '../../../data/medieval/types';
import { $$ } from '../../core/dom';

const STORAGE_KEY = 'sgLang';

export interface Language {
  readonly lang: Lang;
  readonly copy: Copy;
  /** Runs now and after every change of language. */
  onChange: (listener: () => void) => void;
  set: (lang: Lang) => void;
  /** Remembers the visitor's own choice for the next visit. */
  choose: (lang: Lang) => void;
}

const isLang = (value: unknown): value is Lang => value === 'en' || value === 'id';
const isCopyKey = (key: string | undefined): key is CopyKey => key !== undefined && key in COPY.en;

/** Storage can be blocked (private mode, embedded page); the choice then lasts for this visit. */
function readChoice(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveChoice(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // see readChoice
  }
}

export function preferredLang(): Lang {
  const saved = readChoice();
  if (isLang(saved)) return saved;
  return navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en';
}

function translate(copy: Copy): void {
  for (const el of $$('[data-i]')) {
    if (!isCopyKey(el.dataset.i)) continue;
    const text = copy[el.dataset.i];
    // the page arrives in English; writing it again would only paint everything twice
    if (el.textContent !== text) el.textContent = text;
  }
  for (const el of $$<HTMLInputElement>('[data-ip]')) {
    if (isCopyKey(el.dataset.ip)) el.placeholder = copy[el.dataset.ip];
  }
  for (const el of $$('[data-il]')) {
    if (isCopyKey(el.dataset.il)) el.setAttribute('aria-label', copy[el.dataset.il]);
  }
}

export function createLanguage(): Language {
  let lang: Lang = 'en';
  const listeners: (() => void)[] = [];
  const set = (next: Lang) => {
    lang = next;
    document.documentElement.lang = next;
    translate(COPY[next]);
    for (const listener of listeners) listener();
  };
  return {
    get lang() {
      return lang;
    },
    get copy() {
      return COPY[lang];
    },
    onChange: (listener) => {
      listeners.push(listener);
      listener();
    },
    set,
    choose: (next) => {
      set(next);
      saveChoice(next);
    },
  };
}
