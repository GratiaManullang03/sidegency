// AI chatbots: a scripted assistant answers from its notes and marks the note it used.
import { CHAT, CHAT_KEYWORDS, SUGGESTED, type AnswerId } from '../../../data/medieval/chat';
import { fill } from '../../../lib/template';
import { $$, mustGet } from '../../core/dom';
import type { MedievalContext } from '../core/context';
import { make } from '../core/elements';
import { onceVisible, showScene } from '../core/visible';
import { createLibraryScene } from '../gl/scenes/library';

const READ_QUESTION_MS = 500;
const LOOK_UP_MS = 450;
const PER_WORD_MS = 38;

export function initChat({ language, scenes, motion }: MedievalContext): void {
  const section = mustGet('.chat');
  const log = mustGet('#log');
  const notesList = mustGet('#notes');
  const suggestions = mustGet('#asks');
  const form = mustGet<HTMLFormElement>('#own');
  const input = mustGet<HTMLInputElement>('#own-q');
  let hasBeenSeen = false;
  /** Number of the newest question; an older answer stops when it changes. */
  let newest = 0;
  let setGlowing: (isGlowing: boolean) => void = () => undefined;

  const pause = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, motion ? ms : 0));
  const scrollToEnd = () => {
    log.scrollTop = log.scrollHeight;
  };
  const markNote = (index: number | null) => {
    $$('li', notesList).forEach((note, i) => note.classList.toggle('hit', i === index));
    setGlowing(index !== null);
  };

  async function ask(id: AnswerId, question: string): Promise<void> {
    const mine = ++newest;
    const isOutdated = () => mine !== newest;
    const { copy, lang } = language;
    const { text, note } = CHAT[lang].answers[id];

    $$<HTMLButtonElement>('button', suggestions).forEach((button, i) => {
      button.disabled = SUGGESTED[i] === id;
    });
    markNote(null);
    log.append(make('p', 'q', question));
    scrollToEnd();
    await pause(READ_QUESTION_MS);
    if (isOutdated()) return;
    markNote(note);
    await pause(LOOK_UP_MS);
    if (isOutdated()) return;

    const reply = make('p', 'r');
    const words = make('span');
    reply.append(words);
    log.append(reply);
    if (motion) {
      for (const word of text.split(' ')) {
        words.append(`${word} `);
        scrollToEnd();
        await pause(PER_WORD_MS);
        if (isOutdated()) break;
      }
    }
    words.textContent = text;
    const source = note === null ? copy.chatNoSource : fill(copy.chatSource, { number: note + 1 });
    reply.append(make('small', '', source));
    scrollToEnd();
  }

  const askFirst = () => void ask(SUGGESTED[0], CHAT[language.lang].questions[SUGGESTED[0]]);

  language.onChange(() => {
    const script = CHAT[language.lang];
    newest++;
    log.replaceChildren();
    notesList.replaceChildren(
      ...script.notes.map((note, i) => {
        const item = make('li');
        item.append(make('b', '', String(i + 1)), make('span', '', note));
        return item;
      }),
    );
    suggestions.replaceChildren(
      ...SUGGESTED.map((id) => {
        const button = make('button', '', script.questions[id]);
        button.type = 'button';
        button.addEventListener('click', () => void ask(id, script.questions[id]));
        return button;
      }),
    );
    if (hasBeenSeen) askFirst();
  });

  onceVisible(mustGet('.talk', section), 0.4, () => {
    hasBeenSeen = true;
    // a quick visitor may already have asked something
    if (!log.hasChildNodes()) askFirst();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) {
      input.focus();
      return;
    }
    const match = CHAT_KEYWORDS.find(([pattern]) => pattern.test(question));
    input.value = '';
    void ask(match?.[1] ?? 'unknown', question);
  });

  scenes.add('library', section, (tools) => {
    const canvas = mustGet<HTMLCanvasElement>('.back canvas', section);
    const scene = createLibraryScene(tools, canvas, section);
    ({ setGlowing } = scene);
    showScene(canvas, scene.frame);
  });
}
