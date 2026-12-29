// One hidden WebGL canvas draws every scene; each section shows a copy in its own 2D canvas
// (scene.ts). The artwork and shaders are therefore loaded once, and the pictures never drift from
// the page while it scrolls.
import { parseShader } from './shaders';
import { loadPicture, type ArtworkUrls, type TextureName } from './textures';

export interface Mesh {
  /** Replaced when the browser gives a lost context back. */
  vao: WebGLVertexArrayObject;
  readonly indexCount: number;
}

export interface Texture {
  handle: WebGLTexture;
}

export type UniformValue = number | readonly number[] | Float32Array;
export type Uniforms = Readonly<Record<string, UniformValue>>;

export type DrawProgram = (
  uniforms: Uniforms,
  mesh: Mesh,
  texture?: Texture,
  instances?: number,
) => void;

export interface Engine {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  /** Compiles a shaders/*.glsl file. */
  program: (source: string) => DrawProgram;
  /** Flat grid of `columns` × `rows` cells in 0–1 space; `spacing` places the rows. */
  grid: (columns: number, rows: number, spacing?: (row: number) => number) => Mesh;
  /** Any other mesh: `build` fills the vertex array that is bound when it runs. */
  mesh: (indexCount: number, build: () => void) => Mesh;
  /** `image` has to stay available, for when the context is lost. */
  texture: (image: TexImageSource) => Texture;
  load: (names: readonly TextureName[]) => Promise<void>;
  /** A texture that `load` has finished; throws when a scene forgot to load it. */
  get: (name: TextureName) => Texture;
  /** Resolves when the graphics driver has compiled every program so far. */
  compiled: () => Promise<void>;
  isLost: () => boolean;
}

const MAX_ANISOTROPY = 4;
const SHARP_PIXEL_RATIO = 1.5;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('WebGL could not create a shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function setUniform(
  gl: WebGL2RenderingContext,
  location: WebGLUniformLocation,
  value: UniformValue,
): void {
  if (typeof value === 'number') {
    gl.uniform1f(location, value);
    return;
  }
  switch (value.length) {
    case 2:
      return gl.uniform2fv(location, value);
    case 3:
      return gl.uniform3fv(location, value);
    case 4:
      return gl.uniform4fv(location, value);
    case 16:
      return gl.uniformMatrix4fv(location, false, value);
    default:
      throw new Error(`No uniform type with ${value.length} values`);
  }
}

interface Program {
  handle: WebGLProgram;
  locations: Map<string, WebGLUniformLocation | null>;
  isChecked: boolean;
}

function checkProgram(gl: WebGL2RenderingContext, handle: WebGLProgram): void {
  if (gl.getProgramParameter(handle, gl.LINK_STATUS) || gl.isContextLost()) return;
  const logs = (gl.getAttachedShaders(handle) ?? []).map((shader) => gl.getShaderInfoLog(shader));
  throw new Error(`Shader program: ${[gl.getProgramInfoLog(handle), ...logs].join('\n')}`);
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

/** Throws when the browser has no WebGL2; the page then stays in its still version. */
export function createEngine(artwork: ArtworkUrls): Engine {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    // sharp screens hide the steps, and their many pixels are what costs time
    antialias: devicePixelRatio < SHARP_PIXEL_RATIO,
    powerPreference: 'high-performance',
  });
  if (!gl) throw new Error('WebGL2 is not available');
  const setDefaults = () => {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  };
  setDefaults();
  const anisotropic = gl.getExtension('EXT_texture_filter_anisotropic');
  const parallel = gl.getExtension('KHR_parallel_shader_compile');

  // A browser can take the context away (sleeping tab, driver reset) and give it back empty.
  // Everything on the graphics card is therefore made by a function that can run again.
  let isContextLost = false;
  const makers: (() => void | Promise<void>)[] = [];
  /** The returned object stays the same; its contents are replaced when the context comes back. */
  const keep = <T extends object>(make: () => T): T => {
    const made = make();
    makers.push(() => {
      Object.assign(made, make());
    });
    return made;
  };
  canvas.addEventListener('webglcontextlost', (event) => {
    // without this the browser never gives it back
    event.preventDefault();
    isContextLost = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    // extensions have to be asked for again
    gl.getExtension('EXT_texture_filter_anisotropic');
    gl.getExtension('KHR_parallel_shader_compile');
    setDefaults();
    void Promise.all(makers.map((make) => make())).then(() => {
      isContextLost = gl.isContextLost();
    });
  });

  const programs: Program[] = [];
  const program: Engine['program'] = (source) => {
    const { vertex, fragment } = parseShader(source);
    const linked = keep<Program>(() => {
      const handle = gl.createProgram();
      gl.attachShader(handle, compile(gl, gl.VERTEX_SHADER, vertex));
      gl.attachShader(handle, compile(gl, gl.FRAGMENT_SHADER, fragment));
      // `a` is the vertex position in every shader, `b` the per-instance data
      gl.bindAttribLocation(handle, 0, 'a');
      gl.bindAttribLocation(handle, 1, 'b');
      gl.linkProgram(handle);
      return { handle, locations: new Map(), isChecked: false };
    });
    programs.push(linked);
    const locate = (name: string) => {
      let location = linked.locations.get(name);
      if (location === undefined) {
        location = gl.getUniformLocation(linked.handle, name);
        linked.locations.set(name, location);
      }
      return location;
    };
    return (uniforms, mesh, texture, instances) => {
      // asking earlier would make the page wait for the compiler
      if (!linked.isChecked) checkProgram(gl, linked.handle);
      linked.isChecked = true;
      gl.useProgram(linked.handle);
      for (const name in uniforms) {
        const value = uniforms[name];
        if (value === undefined) continue;
        const location = locate(name);
        // a uniform the compiler removed as unused has no location
        if (location) setUniform(gl, location, value);
      }
      if (texture) gl.bindTexture(gl.TEXTURE_2D, texture.handle);
      gl.bindVertexArray(mesh.vao);
      if (instances === undefined) {
        gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0);
      } else {
        gl.drawElementsInstanced(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0, instances);
      }
    };
  };

  const mesh: Engine['mesh'] = (indexCount, build) =>
    keep(() => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      build();
      return { vao, indexCount };
    });

  const grid: Engine['grid'] = (columns, rows, spacing = (row) => row / rows) => {
    const vertices: number[] = [];
    const indices: number[] = [];
    for (let y = 0; y <= rows; y++) {
      for (let x = 0; x <= columns; x++) vertices.push(x / columns, spacing(y));
    }
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const a = y * (columns + 1) + x;
        const below = a + columns + 1;
        indices.push(a, a + 1, below, below, a + 1, below + 1);
      }
    }
    const vertexData = new Float32Array(vertices);
    const indexData = new Uint16Array(indices);
    return mesh(indices.length, () => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, vertexData, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indexData, gl.STATIC_DRAW);
    });
  };

  const upload = (image: TexImageSource): Texture => {
    const handle = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, handle);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (anisotropic) {
      gl.texParameterf(gl.TEXTURE_2D, anisotropic.TEXTURE_MAX_ANISOTROPY_EXT, MAX_ANISOTROPY);
    }
    return { handle };
  };
  const texture: Engine['texture'] = (image) => keep(() => upload(image));

  const ready = new Map<TextureName, Texture>();
  const loading = new Map<TextureName, Promise<void>>();
  // one upload per frame: together they would freeze the page while it opens
  let lastTurn: Promise<unknown> = Promise.resolve();
  const turn = () => {
    lastTurn = lastTurn.then(nextFrame);
    return lastTurn;
  };
  const loadOne = async (name: TextureName) => {
    const make = async () => {
      const picture = await loadPicture(artwork[name]);
      await turn();
      ready.set(name, upload(picture));
      // the decoded copy takes several MB; a lost context decodes the cached file again
      picture.close();
    };
    await make();
    makers.push(make);
  };

  return {
    gl,
    canvas,
    program,
    grid,
    mesh,
    texture,
    compiled: async () => {
      if (!parallel) return;
      const isPending = ({ handle }: Program) =>
        !gl.getProgramParameter(handle, parallel.COMPLETION_STATUS_KHR);
      while (!isContextLost && programs.some(isPending)) await nextFrame();
    },
    load: async (names) => {
      await Promise.all(
        names.map((name) => {
          const pending = loading.get(name) ?? loadOne(name);
          loading.set(name, pending);
          return pending;
        }),
      );
    },
    get: (name) => {
      const found = ready.get(name);
      if (!found) throw new Error(`Texture "${name}" was used before it was loaded`);
      return found;
    },
    isLost: () => isContextLost,
  };
}
