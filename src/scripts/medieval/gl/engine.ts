// One hidden WebGL canvas draws every scene; each section shows a copy in its own 2D canvas
// (scene.ts). The artwork and shaders are therefore loaded once, and the pictures never drift from
// the page while it scrolls.
import { parseShader } from './shaders';
import { TEXTURE_URLS, type TextureName } from './textures';

export interface Mesh {
  vao: WebGLVertexArrayObject;
  indexCount: number;
}

export type UniformValue = number | readonly number[] | Float32Array;
export type Uniforms = Readonly<Record<string, UniformValue>>;

export type DrawProgram = (
  uniforms: Uniforms,
  mesh: Mesh,
  texture?: WebGLTexture,
  instances?: number,
) => void;

export interface Engine {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  /** Compiles a shaders/*.glsl file. */
  program: (source: string) => DrawProgram;
  /** Flat grid of `columns` × `rows` cells in 0–1 space; `spacing` places the rows. */
  grid: (columns: number, rows: number, spacing?: (row: number) => number) => Mesh;
  texture: (image: TexImageSource) => WebGLTexture;
  load: (names: readonly TextureName[]) => Promise<void>;
  /** A texture that `load` has finished; throws when a scene forgot to load it. */
  get: (name: TextureName) => WebGLTexture;
  isLost: () => boolean;
}

const MAX_ANISOTROPY = 4;

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('WebGL could not create a shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
    throw new Error(`Shader: ${gl.getShaderInfoLog(shader) ?? 'unknown error'}`);
  }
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
  const list = Float32Array.from(value);
  switch (list.length) {
    case 2:
      return gl.uniform2fv(location, list);
    case 3:
      return gl.uniform3fv(location, list);
    case 4:
      return gl.uniform4fv(location, list);
    case 16:
      return gl.uniformMatrix4fv(location, false, list);
    default:
      throw new Error(`No uniform type with ${list.length} values`);
  }
}

/** Throws when the browser has no WebGL2; the page then stays in its still version. */
export function createEngine(): Engine {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) throw new Error('WebGL2 is not available');
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  let isContextLost = false;
  canvas.addEventListener('webglcontextlost', () => {
    isContextLost = true;
  });

  const program: Engine['program'] = (source) => {
    const { vertex, fragment } = parseShader(source);
    const handle = gl.createProgram();
    gl.attachShader(handle, compile(gl, gl.VERTEX_SHADER, vertex));
    gl.attachShader(handle, compile(gl, gl.FRAGMENT_SHADER, fragment));
    // `a` is the vertex position in every shader, `b` the per-instance data
    gl.bindAttribLocation(handle, 0, 'a');
    gl.bindAttribLocation(handle, 1, 'b');
    gl.linkProgram(handle);
    if (!gl.getProgramParameter(handle, gl.LINK_STATUS) && !gl.isContextLost()) {
      throw new Error(`Shader program: ${gl.getProgramInfoLog(handle) ?? 'unknown error'}`);
    }
    const locations = new Map<string, WebGLUniformLocation | null>();
    const locate = (name: string) => {
      let location = locations.get(name);
      if (location === undefined) {
        location = gl.getUniformLocation(handle, name);
        locations.set(name, location);
      }
      return location;
    };
    return (uniforms, mesh, texture, instances) => {
      gl.useProgram(handle);
      for (const [name, value] of Object.entries(uniforms)) {
        const location = locate(name);
        // a uniform the compiler removed as unused has no location
        if (location) setUniform(gl, location, value);
      }
      if (texture) gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.bindVertexArray(mesh.vao);
      if (instances === undefined) {
        gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0);
      } else {
        gl.drawElementsInstanced(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0, instances);
      }
    };
  };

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
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    return { vao, indexCount: indices.length };
  };

  const texture: Engine['texture'] = (image) => {
    const handle = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, handle);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const anisotropic = gl.getExtension('EXT_texture_filter_anisotropic');
    if (anisotropic) {
      gl.texParameterf(gl.TEXTURE_2D, anisotropic.TEXTURE_MAX_ANISOTROPY_EXT, MAX_ANISOTROPY);
    }
    return handle;
  };

  const ready = new Map<TextureName, WebGLTexture>();
  const loading = new Map<TextureName, Promise<void>>();
  const loadOne = async (name: TextureName) => {
    const image = new Image();
    image.src = TEXTURE_URLS[name];
    await image.decode();
    ready.set(name, texture(image));
  };

  return {
    gl,
    canvas,
    program,
    grid,
    texture,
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
