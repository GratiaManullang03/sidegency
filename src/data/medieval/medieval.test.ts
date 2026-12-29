// Fail fast on inconsistent content of the medieval style.
import { describe, expect, it } from 'vitest';
import { CHAT } from './chat';
import { COPY } from './copy';
import { CITIES, HUB, INDONESIA } from './indonesia';
import { GRATIA_SERVICES, MEDIEVAL_NAV, MEDIEVAL_SECTION_IDS, PIERE_SERVICES } from './nav';
import { DEPARTURES, SAMPLE_APP, SEATS } from './sample-app';
import { TAPESTRY } from './tapestry';

const placeholders = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(([key]) => key).sort();

describe('copy', () => {
  it('has the same keys and placeholders in both languages', () => {
    expect(Object.keys(COPY.id).sort()).toEqual(Object.keys(COPY.en).sort());
    const id = new Map(Object.entries(COPY.id));
    for (const [key, text] of Object.entries(COPY.en)) {
      expect(text, key).not.toBe('');
      expect(placeholders(id.get(key) ?? ''), key).toEqual(placeholders(text));
    }
  });

  it('counts the stitches that are really there', () => {
    const count = TAPESTRY.width * TAPESTRY.height;
    expect(COPY.en.websitesCaption).toContain(count.toLocaleString('en-US'));
    expect(COPY.id.websitesCaption).toContain(count.toLocaleString('id-ID'));
  });
});

describe('links', () => {
  it.each([...MEDIEVAL_NAV, ...GRATIA_SERVICES, ...PIERE_SERVICES])(
    '$href points at a section',
    ({ href }) => {
      expect(MEDIEVAL_SECTION_IDS.map((id) => `#${id}`)).toContain(href);
    },
  );
});

describe('grids', () => {
  it('fill their width and height exactly', () => {
    expect(TAPESTRY.stitches).toHaveLength(TAPESTRY.width * TAPESTRY.height);
    expect(INDONESIA.land).toHaveLength(INDONESIA.width * INDONESIA.height);
  });

  it.each([HUB, ...CITIES])('$name lies on the map', ({ lon, lat }) => {
    const { west, north, step, width, height } = INDONESIA;
    expect((lon - west) / step).toBeGreaterThan(0);
    expect((lon - west) / step).toBeLessThan(width);
    expect((north - lat) / step).toBeGreaterThan(0);
    expect((north - lat) / step).toBeLessThan(height);
  });
});

describe('demos', () => {
  it.each(['en', 'id'] as const)('%s has every day, trip and note', (lang) => {
    expect(SAMPLE_APP[lang].days).toHaveLength(SEATS.length);
    expect(SAMPLE_APP[lang].trips).toHaveLength(DEPARTURES.length);
    const { answers, notes } = CHAT[lang];
    for (const { note } of Object.values(answers)) {
      if (note !== null) expect(notes[note]).toBeDefined();
    }
  });
});
