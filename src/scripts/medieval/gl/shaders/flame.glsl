//@vertex
in vec2 a;
uniform mat4 m;
uniform vec4 r;
out vec2 p;
void main() {
  p = a;
  gl_Position = m * vec4(r.x + (a.x - .5) * r.w, r.y + a.y * r.w * 2., r.z, 1.);
}

//@fragment
//@include noise
//@include engraving
in vec2 p;
uniform float t, id;
void main() {
  float y = p.y;
  vec4 c = vec4(0);
  float x = (p.x - .5) * 2.;
  if (y < .42) {
    float w = .10 + .22 * smoothstep(.25, .42, y);
    if (abs(x) < w)
      c = vec4(mix(vec3(.20, .12, .08), SAF * .6, step(.33, y)), 1.);
  }
  float v = (y - .36) / .62;
  x += (ns(vec2(id * 9., v * 2.5 - t * 2.4)) - .5) * .8 * v;
  float s = .52 * sqrt(max(v, 0.)) * pow(max(1. - v, 0.), .8) * 2.;
  float d = s - abs(x);
  if (v > 0. && d > 0.) {
    c = vec4(TER, 1.);
    if (d > .16)
      c.rgb = SAF;
    if (d > .36 && v < .6)
      c.rgb = SAND;
  }
  o = c;
}
