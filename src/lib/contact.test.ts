import { describe, expect, it } from 'vitest';
import { CONTACT } from '../data/contact';
import { buildMailto, validateContact, type ContactFields } from './contact';

const VALID: ContactFields = {
  name: 'Sari',
  email: 'sari@example.com',
  type: 'A1 Landing page / website',
  message: 'We need a landing page.\nLaunch in May.',
};

describe('validateContact', () => {
  it('accepts a complete form', () => {
    expect(validateContact(VALID)).toEqual({});
  });

  it('flags every empty field with its legacy message', () => {
    expect(validateContact({ name: '', email: '', type: '', message: '' })).toEqual({
      name: CONTACT.fields.name.error,
      email: CONTACT.fields.email.error,
      type: CONTACT.fields.type.error,
      message: CONTACT.fields.message.error,
    });
  });

  it('treats whitespace-only values as empty', () => {
    expect(validateContact({ ...VALID, name: '   ', message: '\n\t' })).toEqual({
      name: CONTACT.fields.name.error,
      message: CONTACT.fields.message.error,
    });
  });

  it.each(['sari', 'sari@example', '@example.com', 'sari @example.com', 'sari@.com'])(
    'rejects the malformed email %j',
    (email) => {
      expect(validateContact({ ...VALID, email })).toEqual({ email: CONTACT.fields.email.error });
    },
  );

  it('allows surrounding spaces around a good email', () => {
    expect(validateContact({ ...VALID, email: '  sari@example.co.id ' })).toEqual({});
  });
});

describe('buildMailto', () => {
  it('addresses the studio with the project type as subject', () => {
    const url = new URL(buildMailto(VALID, 'hello@sidegency.example'));
    expect(url.protocol).toBe('mailto:');
    expect(url.pathname).toBe('hello@sidegency.example');
    expect(url.searchParams.get('subject')).toBe('Project: A1 Landing page / website');
  });

  it('puts every field in the body, message last after a blank line', () => {
    const url = new URL(buildMailto(VALID, 'hello@sidegency.example'));
    expect(url.searchParams.get('body')).toBe(
      'Name: Sari\nEmail: sari@example.com\nProject: A1 Landing page / website\n\n' +
        'We need a landing page.\nLaunch in May.',
    );
  });

  it('encodes characters that would break the query string', () => {
    const url = buildMailto({ ...VALID, name: 'A&B ?=#' }, 'hello@sidegency.example');
    expect(url).not.toContain('A&B');
    expect(new URL(url).searchParams.get('body')).toContain('Name: A&B ?=#');
  });
});
