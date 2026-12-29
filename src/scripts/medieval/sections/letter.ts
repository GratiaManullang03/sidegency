// The contact letter: checks it, then opens it in the visitor's email app or WhatsApp, or copies
// it. Channels without real contact details are not on the page (lib/channels.ts).
import { TOPIC_IDS, TOPICS, type TopicId } from '../../../data/medieval/letter';
import { SITE } from '../../../data/site';
import { realEmail, realWhatsapp } from '../../../lib/channels';
import {
  findLetterProblem,
  letterMailto,
  letterWhatsapp,
  writeLetter,
  type Letter,
} from '../../../lib/letter';
import { $$, mustGet } from '../../core/dom';
import type { MedievalContext } from '../core/context';

type Channel = 'email' | 'whatsapp' | 'copy';

const isTopic = (value: string | undefined): value is TopicId =>
  TOPIC_IDS.some((id) => id === value);

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // no permission, or not a secure page; the visitor is told to copy by hand
    return false;
  }
}

export function initLetter({ gsap, language, motion }: MedievalContext): void {
  const form = mustGet<HTMLFormElement>('#letter');
  const topic = mustGet<HTMLSelectElement>('#f-topic');
  const problemBox = mustGet('#err');
  const doneBox = mustGet('#ok');
  const controls = {
    name: mustGet<HTMLInputElement>('#f-name'),
    message: mustGet<HTMLTextAreaElement>('#f-message'),
    email: mustGet<HTMLInputElement>('#f-email'),
  };
  const from = mustGet<HTMLInputElement>('#f-from');
  const email = realEmail(SITE.email);
  const whatsapp = realWhatsapp(SITE.whatsapp);
  // messages under the form replace the browser's bubbles once JS runs
  form.noValidate = true;

  const clearMessages = () => {
    problemBox.textContent = '';
    doneBox.textContent = '';
    form.classList.remove('sealed');
    for (const control of Object.values(controls)) {
      control.removeAttribute('aria-invalid');
      control.removeAttribute('aria-describedby');
    }
  };

  language.onChange(() => {
    for (const option of topic.options) {
      if (isTopic(option.value)) option.textContent = TOPICS[language.lang][option.value];
    }
    clearMessages();
  });
  for (const link of $$('[data-topic]')) {
    link.addEventListener('click', () => {
      if (isTopic(link.dataset.topic)) topic.value = link.dataset.topic;
    });
  }

  const readLetter = (): Letter => ({
    name: controls.name.value.trim(),
    from: from.value.trim(),
    topic: isTopic(topic.value) ? TOPICS[language.lang][topic.value] : '',
    message: controls.message.value.trim(),
    email: controls.email.value.trim(),
  });

  async function send(letter: Letter, channel: Channel): Promise<boolean> {
    const { copy } = language;
    if (channel === 'email' && email) {
      location.href = letterMailto(letter, copy, email);
      return true;
    }
    if (channel === 'whatsapp' && whatsapp) {
      window.open(letterWhatsapp(letter, copy, whatsapp), '_blank', 'noopener');
      return true;
    }
    return copyText(writeLetter(letter, copy));
  }

  const stampSeal = () => {
    gsap
      .timeline()
      .fromTo(
        '.seal',
        { scale: 2.6, rotation: 24, opacity: 0 },
        { scale: 1, rotation: -9, opacity: 1, duration: 0.34, ease: 'power3.in' },
      )
      .fromTo(form, { y: 0 }, { y: 7, duration: 0.06, yoyo: true, repeat: 1 })
      .fromTo('.seal', { scale: 0.94 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
  };

  form.addEventListener('input', clearMessages);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearMessages();
    const { copy } = language;
    const letter = readLetter();
    const problem = findLetterProblem(letter);
    if (problem) {
      problemBox.textContent = copy[problem.message];
      const control = controls[problem.field];
      control.setAttribute('aria-invalid', 'true');
      control.setAttribute('aria-describedby', 'err');
      control.focus();
      return;
    }
    const wanted = event.submitter?.dataset.via;
    const channel: Channel = wanted === 'email' || wanted === 'whatsapp' ? wanted : 'copy';
    if (!(await send(letter, channel))) {
      problemBox.textContent = copy.letterCopyFailed;
      return;
    }
    const done = {
      email: copy.letterDoneEmail,
      whatsapp: copy.letterDoneWhatsapp,
      copy: copy.letterDoneCopy,
    };
    doneBox.textContent = done[channel];
    form.classList.add('sealed');
    if (motion) stampSeal();
  });

  if (!motion) return;
  gsap.from(form, {
    y: 140,
    rotation: 2.5,
    duration: 1.2,
    ease: 'power3.out',
    scrollTrigger: { trigger: form, start: 'top 95%' },
  });
}
