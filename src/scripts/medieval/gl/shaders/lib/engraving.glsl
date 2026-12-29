float ln(float x, float w) {
  float f = abs(fract(x) - .5) * 2., e = fwidth(x) * 2. + 1e-4;
  return smoothstep(w + e, w - e, f);
}
/* engraver's hatching: line density stays even on screen while the lines stay fixed to the surface
 */
float hatch(float c, float w) {
  float l = log2(max(fwidth(c), 1e-6) * 6.5), a = floor(l), k = exp2(-a);
  return mix(ln(c * k, w), ln(c * k * .5, w), l - a);
}
/* courses of cut stone; x = joint darkness, y = id of the stone */
vec2 wall(vec2 p, vec2 s, float j) {
  float r = floor(p.y / s.y);
  p.x += (h1(vec2(r, 3.)) + .5 * mod(r, 2.)) * s.x;
  vec2 c = vec2(floor(p.x / s.x), r), f = fract(p / s);
  p += (ns(p * 9.) - .5) * s.y * .12;
  f = fract(p / s);
  vec2 d = min(f, 1. - f) * s;
  float e = fwidth(p.y) + fwidth(p.x);
  float m = min(d.x, d.y);
  return vec2(1. - smoothstep(j - e * .5, j + e, m), h1(c));
}
float arch(vec2 p, vec3 k) {
  p.x = abs(p.x);
  return p.y > k.y ? length(vec2(p.x + k.z, p.y - k.y)) - (k.x + k.z) : p.x - k.x;
}
