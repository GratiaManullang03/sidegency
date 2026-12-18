// Shapes shared by several data modules. Content stays plain data: no HTML strings.

/** One run of text. `strong` renders as `<b>`, `highlight` as the manifesto `<mark class="hl">`. */
export interface TextSegment {
  readonly text: string;
  readonly emphasis?: 'strong' | 'highlight';
}

/** Text with inline emphasis, rendered segment by segment in order. */
export type RichText = readonly TextSegment[];

/** Props for `ui/SectionHeading.astro`: `<p class="mono sh">` + `<h2 class="h2x kt">`. */
export interface SectionHeadingContent {
  readonly tag: string;
  readonly label: string;
  readonly count?: string;
  readonly title: string;
}

export type Side = 'A' | 'B';

/** Role colour token used for a card's hard shadow (`--sh: var(--c1)`). */
export type AccentToken = 'c1' | 'c2' | 'c3';
