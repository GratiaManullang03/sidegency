import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parseShader } from './shaders';

const FOLDER = new URL('./shaders/', import.meta.url);
const FILES = readdirSync(FOLDER).filter((name) => name.endsWith('.glsl'));

it.each(FILES)('%s has both stages and no open include', (name) => {
  const { vertex, fragment } = parseShader(readFileSync(new URL(name, FOLDER), 'utf8'));
  for (const stage of [vertex, fragment]) {
    expect(stage).toContain('void main()');
    expect(stage).not.toContain('//@');
  }
});
