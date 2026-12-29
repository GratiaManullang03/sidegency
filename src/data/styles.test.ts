import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { errorPath, STYLES, stylePath, switchHref } from './styles';

describe('styles', () => {
  it('gives the default style the root and the other one its own path', () => {
    expect(stylePath('cassette', 'cassette')).toBe('/');
    expect(stylePath('medieval', 'cassette')).toBe('/medieval/');
    expect(stylePath('medieval', 'medieval')).toBe('/');
    expect(stylePath('cassette', 'medieval')).toBe('/cassette/');
  });

  it('gives the default style the 404 file that hosts look for', () => {
    expect(errorPath('404', 'medieval', 'medieval')).toBe('/404');
    expect(errorPath('404', 'medieval', 'cassette')).toBe('/medieval/404/');
  });

  it('asks for the default style by name, so a remembered choice does not win', () => {
    expect(switchHref('cassette', 'cassette')).toBe('/?style=cassette');
    expect(switchHref('medieval', 'cassette')).toBe('/medieval/');
  });

  it.each(STYLES)('$id has a landing page and an error page', ({ home, error }) => {
    expect(existsSync(home)).toBe(true);
    expect(existsSync(error)).toBe(true);
  });
});
