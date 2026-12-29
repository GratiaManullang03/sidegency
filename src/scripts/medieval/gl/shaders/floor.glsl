//@vertex
in vec2 a;
uniform mat4 m;
uniform vec3 f;
out vec2 p;
void main() {
  p = vec2((a.x * 2. - 1.) * f.x, mix(f.y, f.z, a.y));
  gl_Position = m * vec4(p.x, .002, p.y, 1.);
}

//@fragment
//@include noise
//@include engraving
in vec2 p;
uniform float t;
void main() {
  vec2 b = wall(p, vec2(.4, .34), .009);
  float z = -p.y, k = (fract((z - .95) / 1.55 + .5) - .5) * 1.55;
  float lit = .35 + .5 * exp(-k * k * 1.4) + .4 * smoothstep(4., 9., z) + (b.y - .5) * .2;
  vec3 c = mix(vec3(.05, .19, .20), vec3(.64, .47, .25), smoothstep(.2, .9, lit));
  c = mix(c, INK, max(b.x, hatch(p.y * 3., clamp(.85 - lit, 0., .8))));
  float w = .27, aa = fwidth(p.x);
  if (abs(p.x) < w + .02 && p.y < -.2) {
    vec2 q = floor(vec2(p.x, p.y) / .0225);
    float ax = abs(q.x + .5);
    vec3 r = TER;
    float zz = abs(mod(q.y, 14.) - 7.);
    if (ax > 9.)
      r = SAF;
    else if (ax > 8.)
      r = TEAL;
    else if (ax < zz - .5 && ax > zz - 3.)
      r = SAF;
    else if (ax < zz - 3.)
      r = TEAL;
    vec2 st = abs(fract(vec2(p.x, p.y) / .0225) - .5);
    float gap =
        smoothstep(.40, .48, max(st.x, st.y)) * (1. - smoothstep(.15, .5, fwidth(p.y) / .0225));
    r *= .62 + .45 * lit;
    r = mix(r, INK, gap * .45);
    r = mix(INK, r, smoothstep(w + aa, w - aa, abs(p.x)));
    c = mix(c, r, smoothstep(w + .012 + aa, w + .012, abs(p.x)));
  }
  o = vec4(c, 1.);
}
