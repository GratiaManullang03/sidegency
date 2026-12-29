// Contact section and form copy. Source: archive/legacy/index.html 126-134 and the form
// handler in script.js 24-37 (status texts, mailto labels).
import type { TrackId } from './tracks';

/** Form field names; same keys as `ContactFields` in src/lib/contact.ts. */
export type ContactFieldName = 'name' | 'email' | 'type' | 'message';

export interface ContactFieldCopy {
  readonly label: string;
  /** Inline error shown under the field when it is empty or invalid. */
  readonly error: string;
}

export interface ProjectTypeOption {
  readonly id: TrackId;
  /** Option text is `${id} ${label}`, e.g. `A1 Landing page / website`; it is also the submitted value. */
  readonly label: string;
}

export const CONTACT = {
  /** aria-label of the section. */
  label: 'Contact',
  intro: { tag: 'SIDE A', text: 'Tell us what to build' },
  /** `#ch`, kinetic heading. */
  heading: "Let's make a hit.",
  /** In form order. */
  fields: {
    name: { label: 'Name', error: 'Even a nickname works.' },
    email: { label: 'Email', error: "That email looks off. We'd like to reply." },
    type: { label: 'Project type', error: 'Pick a track, any track.' },
    message: { label: 'Message', error: 'Two sentences is plenty.' },
  },
  projectTypes: [
    { id: 'A1', label: 'Landing page / website' },
    { id: 'A2', label: 'Custom MVP / web app' },
    { id: 'A3', label: 'AI chatbot / assistant' },
    { id: 'B1', label: 'Market entry in Indonesia' },
    { id: 'B2', label: 'Creator / KOL management' },
  ],
  submit: 'Send it',
  status: {
    /** Default text of `#ok b`; shown after the endpoint answers `ok`. */
    received: 'Received',
    /** Shown after the mailto: link opens (no endpoint configured). */
    mailReady: 'Mail ready',
    /** Button under both: uncovers the form again. */
    back: 'Back to the form',
    /** `#ferr` text is `${before}${SITE.email}${after}`. */
    sendFailed: { before: "That didn't send. Email us at ", after: ' instead.' },
  },
  /** Labels for the prefilled mailto: subject (`Project: <type>`) and body lines. */
  mailto: {
    subjectPrefix: 'Project: ',
    bodyLabels: { name: 'Name', email: 'Email', type: 'Project' },
  },
  /** Contact lines under the form; values come from SITE. */
  info: { emailLabel: 'Email', whatsappLabel: 'WhatsApp' },
} as const satisfies {
  label: string;
  intro: { tag: string; text: string };
  heading: string;
  fields: Record<ContactFieldName, ContactFieldCopy>;
  projectTypes: readonly ProjectTypeOption[];
  submit: string;
  status: {
    received: string;
    mailReady: string;
    back: string;
    sendFailed: { before: string; after: string };
  };
  mailto: {
    subjectPrefix: string;
    bodyLabels: Record<Exclude<ContactFieldName, 'message'>, string>;
  };
  info: { emailLabel: string; whatsappLabel: string };
};
