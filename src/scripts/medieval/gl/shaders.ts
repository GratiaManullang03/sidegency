// Turns a shaders/*.glsl file into a vertex and a fragment source. Each file holds both, after a
// `//@vertex` and a `//@fragment` line, and may pull in shared code with `//@include <name>`.
import engraving from './shaders/lib/engraving.glsl?raw';
import noise from './shaders/lib/noise.glsl?raw';
import path from './shaders/lib/path.glsl?raw';

const LIBRARY: Readonly<Record<string, string>> = { engraving, noise, path };

const HEADER = '#version 300 es\nprecision highp float;\n';

const withIncludes = (source: string): string =>
  source.replace(/^\/\/@include (\w+)$/gm, (_line, name: string) => {
    const code = LIBRARY[name];
    if (code === undefined) throw new Error(`Unknown shader include: ${name}`);
    return code;
  });

export interface ShaderPair {
  vertex: string;
  fragment: string;
}

export function parseShader(source: string): ShaderPair {
  const match = /^\/\/@vertex\n([\s\S]*)^\/\/@fragment\n([\s\S]*)$/m.exec(source);
  if (!match) throw new Error('A shader file needs //@vertex and //@fragment sections');
  const [, vertex = '', fragment = ''] = match;
  return {
    vertex: HEADER + withIncludes(vertex),
    fragment: `${HEADER}out vec4 o;\n${withIncludes(fragment)}`,
  };
}
