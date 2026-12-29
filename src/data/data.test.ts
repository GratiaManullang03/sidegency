// Fail fast on inconsistent content (CODE_PRINCIPLES §2.5, §17.1).
import { describe, expect, it } from 'vitest';
import { CONTACT } from './contact';
import { HERO } from './hero';
import { MIXTAPES } from './mixtapes';
import {
  FOOTER_LINKS,
  NAV,
  NAV_CTA,
  NAV_LINKS,
  NOT_FOUND_LINKS,
  SECTION_IDS,
  type SectionId,
} from './nav';
import { NOT_FOUND } from './not-found';
import { PROCESS } from './process';
import { SITE } from './site';
import { TRACKLISTS, TRACKS, TRACKS_A, TRACKS_B, type TrackId } from './tracks';

const ALL_TRACK_IDS = ['A1', 'A2', 'A3', 'B1', 'B2'] as const satisfies readonly TrackId[];

const isSectionId = (id: string): id is SectionId => SECTION_IDS.some((s) => s === id);

/** Section a same-page (`#id`) or cassette page (`/#id`) href points at, or null. */
const sectionOf = (href: string): string | null => {
  const match = /^(?:\/(?:\w+\/)?)?#(.+)$/.exec(href);
  return match?.[1] ?? null;
};

describe('section ids', () => {
  it('are unique', () => {
    expect(new Set(SECTION_IDS).size).toBe(SECTION_IDS.length);
  });
});

describe('links', () => {
  const sectionHrefs = [
    ...NAV_LINKS,
    ...FOOTER_LINKS,
    ...NOT_FOUND_LINKS,
    NAV_CTA,
    ...NAV.sideSwitch.sides,
    HERO.ctas.tracklist,
    HERO.ctas.start,
    NOT_FOUND.actions.report,
  ].map((link) => link.href);

  it.each(sectionHrefs)('%s points at an existing section', (href) => {
    const id = sectionOf(href);
    expect(id).not.toBeNull();
    expect(isSectionId(id ?? '')).toBe(true);
  });

  it('nav, footer and 404 link labels are unique within each set', () => {
    for (const set of [NAV_LINKS, FOOTER_LINKS, NOT_FOUND_LINKS]) {
      const labels = set.map((l) => l.label);
      expect(new Set(labels).size).toBe(labels.length);
    }
  });
});

describe('tracks', () => {
  it('have unique ids covering every TrackId in page order', () => {
    expect(TRACKS.map((t) => t.id)).toEqual(ALL_TRACK_IDS);
  });

  it('split cleanly into Side A and Side B', () => {
    expect(TRACKS_A.every((t) => t.id.startsWith('A'))).toBe(true);
    expect(TRACKS_B.every((t) => t.id.startsWith('B'))).toBe(true);
  });

  it('tracklist counts match the number of tracks per side', () => {
    expect(TRACKLISTS.A.count).toBe(`${String(TRACKS_A.length).padStart(2, '0')} tracks`);
    expect(TRACKLISTS.B.count).toBe(`${String(TRACKS_B.length).padStart(2, '0')} tracks`);
  });

  it('show the final commission amount in markup', () => {
    const b2 = TRACKS_B.find((t) => t.id === 'B2');
    expect(b2?.mock.kind === 'creators' && b2.mock.commission.amount).toBe(2_450_000);
  });
});

describe('mixtapes', () => {
  const trackIds = new Set<string>(TRACKS.map((t) => t.id));

  it.each(MIXTAPES.items.map((m) => [m.label, m.tracks] as const))(
    '%s only references existing tracks',
    (_label, tracks) => {
      expect(tracks.length).toBeGreaterThan(0);
      for (const id of tracks) expect(trackIds.has(id)).toBe(true);
    },
  );
});

describe('contact', () => {
  it('project type options are exactly the track ids, in order', () => {
    expect(CONTACT.projectTypes.map((o) => o.id)).toEqual(TRACKS.map((t) => t.id));
  });
});

describe('process', () => {
  it('numbers steps 1..n in order', () => {
    expect(PROCESS.steps.map((s) => s.n)).toEqual(PROCESS.steps.map((_s, i) => i + 1));
  });
});

describe('site', () => {
  it('has one link per social network', () => {
    const names = SITE.socials.map((s) => s.name);
    expect(new Set(names).size).toBe(names.length);
  });
});
