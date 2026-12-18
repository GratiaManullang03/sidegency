import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PALETTE } from './palette';

const TOKENS_CSS = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8');

/** `aSurface` → `--a-surface` */
function toCustomProperty(name: string): string {
  return `--${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
}

/** Every raw colour token (`--a-*` / `--b-*` set to a hex literal) declared in tokens.css. */
function readRawTokens(css: string): Map<string, string> {
  const declaration = /(--[ab]-[a-z]+)\s*:\s*(#[0-9a-fA-F]{3,8})\s*;/g;
  return new Map([...css.matchAll(declaration)].map(([, prop = '', hex = '']) => [prop, hex]));
}

describe('palette', () => {
  const tokens = readRawTokens(TOKENS_CSS);

  it.each(Object.entries(PALETTE))('%s matches tokens.css', (name, hex) => {
    expect(tokens.get(toCustomProperty(name))?.toUpperCase()).toBe(hex.toUpperCase());
  });

  it('declares exactly the ten locked colours, no more', () => {
    expect(tokens.size).toBe(10);
    expect(Object.keys(PALETTE)).toHaveLength(10);
  });
});
