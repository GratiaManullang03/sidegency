// Text of the page shell outside nav and footer: preloader, tape counter, cursor labels.
// Source: archive/legacy/index.html 24-26 and script.js 78-79 (cursor labels).

export const PRELOADER = {
  /** Visible status line between the two reels. */
  status: 'INSERTING TAPE...',
} as const;

export const TAPE_COUNTER = {
  /** Prefix before the zero-padded scroll percentage (`TAPE 000`). */
  label: 'TAPE',
} as const;

/** Labels the custom cursor shows while hovering each kind of target. */
export const CURSOR_LABELS = {
  /** Buttons, nav links, A/B switch, burger, FAQ questions, text links. */
  play: 'PLAY',
  /** Hero stickers. */
  drag: 'DRAG',
  /** Hero seam knob. */
  seam: '◀ A|B ▶',
  /** Work posters and mixtape cards. */
  view: 'VIEW',
  /** Team panels. */
  flip: 'FLIP',
} as const;
