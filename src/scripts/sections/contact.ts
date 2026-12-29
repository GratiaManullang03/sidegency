// Contact: form submit (validate, then mailto: or the form provider) plus the section's motion.
// Ported from wireForm() and initContact() in archive/legacy/script.js 24-37, 149, 196-198.
import { PUBLIC_FORM_ENDPOINT } from 'astro:env/client';
import type { MotionContext } from '../core/context';
import { $$, mustGet } from '../core/dom';
import { M, cut, drop, kin } from '../core/motion';
import { CONTACT, type ContactFieldName } from '../../data/contact';
import { SITE } from '../../data/site';
import { buildMailto, validateContact, type ContactFields } from '../../lib/contact';

const SHAKE_PX = 10;
const SHAKE_S = 0.4;
const SHAKE_STEPS = 6;
const STAMP_FROM_SCALE = 2.2;
const STAMP_S = 0.3;
const STAMP_STEPS = 3;

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

interface Field {
  wrap: HTMLElement;
  control: FormControl;
}

interface ContactForm {
  form: HTMLFormElement;
  submit: HTMLButtonElement;
  failure: HTMLElement;
  result: HTMLElement;
  stamp: HTMLElement;
  back: HTMLButtonElement;
  fields: Field[];
}

function getForm(): ContactForm {
  const form = mustGet<HTMLFormElement>('#f');
  const result = mustGet('#ok');
  return {
    form,
    submit: mustGet<HTMLButtonElement>('button[type=submit]', form),
    failure: mustGet('#ferr'),
    result,
    stamp: mustGet('b', result),
    back: mustGet<HTMLButtonElement>('button', result),
    fields: $$('.fld', form).map((wrap) => ({
      wrap,
      control: mustGet<FormControl>('input, select, textarea', wrap),
    })),
  };
}

function readFields(form: HTMLFormElement): ContactFields {
  const data = new FormData(form);
  // every control is a text input, select or textarea, so each value is a string
  const value = (name: ContactFieldName) => String(data.get(name) ?? '');
  return {
    name: value('name'),
    email: value('email'),
    type: value('type'),
    message: value('message'),
  };
}

function isFieldName(name: string): name is ContactFieldName {
  return name in CONTACT.fields;
}

function setFieldError(field: Field, isBad: boolean): void {
  const { wrap, control } = field;
  wrap.classList.toggle('bad', isBad);
  if (isBad) {
    control.setAttribute('aria-invalid', 'true');
    control.setAttribute('aria-describedby', `${control.id}-er`);
    return;
  }
  // only described while the message shows, so a valid field is never read out as an error
  control.removeAttribute('aria-invalid');
  control.removeAttribute('aria-describedby');
}

/** The fields that fail validation right now, in form order. */
function findInvalid(ui: ContactForm): Field[] {
  const errors = validateContact(readFields(ui.form));
  return ui.fields.filter(({ control }) => isFieldName(control.name) && control.name in errors);
}

/** Marks every field valid or not and returns the invalid ones. */
function showErrors(ui: ContactForm): Field[] {
  const invalid = findInvalid(ui);
  for (const field of ui.fields) setFieldError(field, invalid.includes(field));
  return invalid;
}

/** Clears a message as soon as its field is fixed; new messages still wait for submit. */
function clearFixedErrors(ui: ContactForm): void {
  const invalid = findInvalid(ui);
  for (const field of ui.fields) {
    if (field.wrap.classList.contains('bad') && !invalid.includes(field))
      setFieldError(field, false);
  }
}

export function initContact(ctx: MotionContext): void {
  const ui = getForm();
  const { gsap, isReducedMotion } = ctx;
  // inline messages replace the browser's bubbles once JS runs
  ui.form.noValidate = true;

  const shake = (targets: HTMLElement[]) => {
    if (isReducedMotion) return;
    gsap.fromTo(targets, { x: -SHAKE_PX }, { x: 0, duration: SHAKE_S, ease: M.cut(SHAKE_STEPS) });
  };

  const showResult = (text: string) => {
    ui.stamp.textContent = text;
    ui.result.hidden = false;
    // the form underneath is covered, so the keyboard must not reach it
    ui.back.focus({ preventScroll: true });
    if (isReducedMotion) return;
    gsap.fromTo(
      ui.stamp,
      { scale: STAMP_FROM_SCALE, opacity: 0 },
      { scale: 1, opacity: 1, duration: STAMP_S, ease: M.cut(STAMP_STEPS) },
    );
  };

  ui.back.addEventListener('click', () => {
    ui.result.hidden = true;
    ui.fields[0]?.control.focus({ preventScroll: true });
  });
  ui.form.addEventListener('input', () => clearFixedErrors(ui));
  ui.form.addEventListener('submit', async (event) => {
    event.preventDefault();
    ui.failure.hidden = true;
    const invalid = showErrors(ui);
    if (invalid.length) {
      shake(invalid.map(({ wrap }) => wrap));
      // keyboard and screen-reader users land on the first thing to fix
      invalid[0]?.control.focus();
      return;
    }

    if (!PUBLIC_FORM_ENDPOINT) {
      location.href = buildMailto(readFields(ui.form), SITE.email);
      showResult(CONTACT.status.mailReady);
      return;
    }

    ui.submit.disabled = true;
    try {
      const response = await fetch(PUBLIC_FORM_ENDPOINT, {
        method: 'POST',
        body: new FormData(ui.form),
        headers: { Accept: 'application/json' },
      });
      // success only after a real send; the status code is never shown to the visitor
      if (!response.ok) throw new Error(`Form endpoint answered ${response.status}`);
      // an empty form cannot be sent twice by accident
      ui.form.reset();
      showResult(CONTACT.status.received);
    } catch (error) {
      if (import.meta.env.DEV) console.error('[contact]', error);
      ui.failure.hidden = false;
    } finally {
      ui.submit.disabled = false;
    }
  });

  drop('#f', '#contact');
  cut('#contact .cl .mono', '#contact');
  kin(mustGet('#ch .ln'), '#contact', 'top 70%');
}
