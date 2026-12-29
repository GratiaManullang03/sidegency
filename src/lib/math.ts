// Small maths used by the medieval 3D scenes. Matrices are column-major, as WebGL expects.

export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];
export type Vec4 = readonly [number, number, number, number];
export type Mat4 = Float32Array;

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** GLSL smoothstep: 0 at `from`, 1 at `to`, eased in between. */
export function smoothstep(from: number, to: number, value: number): number {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export function multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0;
      // every index is below 16, the fixed length of a Mat4
      for (let k = 0; k < 4; k++) sum += (a[k * 4 + row] ?? 0) * (b[col * 4 + k] ?? 0);
      out[col * 4 + row] = sum;
    }
  }
  return out;
}

/** `focal` is 1 / tan(half the vertical field of view). */
export function perspective(focal: number, aspect: number, near: number, far: number): Mat4 {
  const depth = near - far;
  // prettier-ignore
  return new Float32Array([
    focal / aspect, 0, 0, 0,
    0, focal, 0, 0,
    0, 0, (far + near) / depth, -1,
    0, 0, (2 * far * near) / depth, 0,
  ]);
}

/** Flat pixel space: x right, y up, origin bottom left. */
export function orthographic(width: number, height: number): Mat4 {
  // prettier-ignore
  return new Float32Array([
    2 / width, 0, 0, 0,
    0, 2 / height, 0, 0,
    0, 0, 0, 0,
    -1, -1, 0, 1,
  ]);
}

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

function normalize(v: Vec3): Vec3 {
  const length = Math.hypot(...v);
  return [v[0] / length, v[1] / length, v[2] / length];
}

/** View matrix for a camera at `eye` that looks at `target`, y up. */
export function lookAt(eye: Vec3, target: Vec3): Mat4 {
  const z = normalize([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]);
  const x = normalize(cross([0, 1, 0], z));
  const y = cross(z, x);
  // prettier-ignore
  return new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1,
  ]);
}

/** Projects a point; returns x and y in clip space (-1 to 1). */
export function project(m: Mat4, [x, y, z]: Vec3): Vec2 {
  const row = (r: number) =>
    (m[r] ?? 0) * x + (m[4 + r] ?? 0) * y + (m[8 + r] ?? 0) * z + (m[12 + r] ?? 0);
  const w = row(3);
  return [row(0) / w, row(1) / w];
}

/** Where the view ray through clip-space (`nx`, `ny`) meets the plane at height `y`: [x, z]. */
export function unprojectToPlane(m: Mat4, nx: number, ny: number, y: number): Vec2 {
  const at = (i: number) => m[i] ?? 0;
  // solve row0 - nx * row3 = 0 and row1 - ny * row3 = 0 for x and z
  const a = at(0) - nx * at(3);
  const b = at(8) - nx * at(11);
  const c = -(at(4) - nx * at(7)) * y - (at(12) - nx * at(15));
  const d = at(1) - ny * at(3);
  const e = at(9) - ny * at(11);
  const f = -(at(5) - ny * at(7)) * y - (at(13) - ny * at(15));
  const det = a * e - b * d;
  return [(c * e - b * f) / det, (a * f - c * d) / det];
}

/** Catmull-Rom curve through `points`; `t` runs from 0 (first point) to 1 (last point). */
export function curveThrough(points: readonly Vec2[], t: number): Vec2 {
  const last = points.length - 1;
  const scaled = clamp(t) * last;
  const i = Math.min(last - 1, Math.floor(scaled));
  const f = scaled - i;
  const point = (n: number): Vec2 => points[clamp(n, 0, last)] ?? [0, 0];
  const [a, b, c, d] = [point(i - 1), point(i), point(i + 1), point(i + 2)];
  const along = (k: 0 | 1) =>
    0.5 *
    (2 * b[k] +
      (c[k] - a[k]) * f +
      (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f +
      (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f);
  return [along(0), along(1)];
}
