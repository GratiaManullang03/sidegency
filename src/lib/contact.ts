// TODO(T2.6): implement and add contact.test.ts
export interface ContactFields {
  name: string;
  email: string;
  type: string;
  message: string;
}

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export function validateContact(_fields: ContactFields): ContactErrors {
  return {};
}

export function buildMailto(_fields: ContactFields, email: string): string {
  return `mailto:${email}`;
}
