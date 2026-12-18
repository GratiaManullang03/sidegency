// Contact form rules, kept free of the DOM so they can be unit tested.
// Ported from the submit handler in archive/legacy/script.js 24-37.
import { CONTACT, type ContactFieldName } from '../data/contact';

export type ContactFields = Record<ContactFieldName, string>;

/** Field name to its inline error message; a field is valid when it has no entry. */
export type ContactErrors = Partial<Record<ContactFieldName, string>>;

// deliberately loose (something@something.tld): the form provider or the reply does the rest
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

const FIELD_NAMES = Object.keys(CONTACT.fields) as ContactFieldName[]; // keys of a typed record

function isFieldValid(name: ContactFieldName, value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  return name !== 'email' || EMAIL_PATTERN.test(trimmed);
}

/** Every field is required; the email also has to look like one. */
export function validateContact(fields: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  for (const name of FIELD_NAMES) {
    if (!isFieldValid(name, fields[name])) errors[name] = CONTACT.fields[name].error;
  }
  return errors;
}

/** `mailto:` link with the project type as subject and every field in the body. */
export function buildMailto(fields: ContactFields, email: string): string {
  const { subjectPrefix, bodyLabels } = CONTACT.mailto;
  const subject = `${subjectPrefix}${fields.type}`;
  const body = [
    `${bodyLabels.name}: ${fields.name}`,
    `${bodyLabels.email}: ${fields.email}`,
    `${bodyLabels.type}: ${fields.type}`,
    '',
    fields.message,
  ].join('\n');
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
