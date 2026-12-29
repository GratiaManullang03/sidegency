// Indonesia as a field of small blocks, one instance per square of land.
import type { LandGrid } from '../../../data/medieval/types';
import type { Vec3 } from '../../../lib/math';
import type { Engine, Mesh } from './engine';

export interface Islands {
  mesh: Mesh;
  count: number;
}

/** Visible faces of a unit block: origin, first edge, second edge. */
const FACES: readonly (readonly [Vec3, Vec3, Vec3])[] = [
  // top
  [
    [0, 1, 0],
    [1, 0, 0],
    [0, 0, 1],
  ],
  // front
  [
    [0, 0, 1],
    [1, 0, 0],
    [0, 1, 0],
  ],
  // left
  [
    [0, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ],
  // right
  [
    [1, 0, 0],
    [0, 0, 1],
    [0, 1, 0],
  ],
];

const CORNERS = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 1],
] as const;

export function createIslands({ gl }: Engine, map: LandGrid): Islands {
  const vertices: number[] = [];
  const indices: number[] = [];
  for (const [origin, u, v] of FACES) {
    const first = vertices.length / 3;
    for (const [a, b] of CORNERS) {
      vertices.push(
        origin[0] + u[0] * a + v[0] * b,
        origin[1] + u[1] * a + v[1] * b,
        origin[2] + u[2] * a + v[2] * b,
      );
    }
    indices.push(first, first + 1, first + 2, first + 2, first + 1, first + 3);
  }

  // column, row and a random number per square, for height and shade
  const squares: number[] = [];
  for (let i = 0; i < map.land.length; i++) {
    if (map.land[i] !== '1') continue;
    const random = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
    squares.push(i % map.width, Math.floor(i / map.width), random);
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const attribute = (location: number, data: number[], divisor: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(location, divisor);
  };
  attribute(0, vertices, 0);
  attribute(1, squares, 1);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  return { mesh: { vao, indexCount: indices.length }, count: squares.length / 3 };
}
