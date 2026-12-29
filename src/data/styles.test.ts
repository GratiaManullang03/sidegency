import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STYLES, stylePath } from './styles';

describe('styles', () => {
  it('gives the default style the root and the other one its own path', () => {
    expect(stylePath('cassette', 'cassette')).toBe('/');
    expect(stylePath('medieval', 'cassette')).toBe('/medieval/');
    expect(stylePath('medieval', 'medieval')).toBe('/');
    expect(stylePath('cassette', 'medieval')).toBe('/cassette/');
  });

  it.each(STYLES)('$id has a page', ({ entrypoint }) => {
    expect(existsSync(entrypoint)).toBe(true);
  });
});
