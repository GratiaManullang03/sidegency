//@vertex
//@include noise
in vec3 a, b;
uniform mat4 m;
uniform float rise, t, hs;
uniform vec3 hov, g0, g1, g2, eye;
out vec3 L, N;
out float id, up, ds;
void main() {
  float k = clamp(rise * 1.6 - b.x / 130. * .6 - b.z * .12, 0., 1.);
  k = k * k * (3. - 2. * k);
  float d = length(b.xy - hov.xy);
  up = hov.z * pow(max(0., 1. - d / 8.), 2.);
  float r;
  r = 1. - abs(length(b.xy - g0.xy) - g0.z * 17.) / 2.4;
  up = max(up, r * (1. - g0.z / 1.6) * step(0., g0.z));
  r = 1. - abs(length(b.xy - g1.xy) - g1.z * 17.) / 2.4;
  up = max(up, r * (1. - g1.z / 1.6) * step(0., g1.z));
  r = 1. - abs(length(b.xy - g2.xy) - g2.z * 17.) / 2.4;
  up = max(up, r * (1. - g2.z / 1.6) * step(0., g2.z));
  float h = (.7 + 1.7 * ns(b.xy * .22) + b.z * .35) * k * hs + up * 2.4;
  vec3 p = vec3(b.x + .04 + a.x * .92, mix(-1.2, h, a.y), b.y + .04 + a.z * .92);
  if (k < .01)
    p.y = -2.;
  L = a;
  id = b.z;
  N = vec3(gl_VertexID < 4 ? 1. : 0., gl_VertexID >= 4 && gl_VertexID < 8 ? 1. : 0., h);
  ds = length(p - eye);
  gl_Position = m * vec4(p, 1.);
}

//@fragment
//@include noise
//@include engraving
in vec3 L, N;
in float id, up, ds;
uniform vec3 fogc;
void main() {
  vec3 top = mix(vec3(.07, .30, .29), vec3(.16, .46, .40), id);
  top = mix(top, vec3(.80, .62, .25), smoothstep(1.7, 2.5, N.z) * .6);
  top = mix(top, TER, smoothstep(.15, .35, up));
  top = mix(top, SAND, smoothstep(.5, .7, up));
  vec3 c;
  if (N.x > .5) {
    c = top;
    vec2 f = abs(L.xz - .5);
    c = mix(c, INK, smoothstep(.44, .49, max(f.x, f.y)) * .7);
    c = mix(c, INK, ln((L.x + L.z) * 2.5, .16) * .28 * smoothstep(90., 40., ds));
  } else {
    c = top * (N.y > .5 ? .62 : .42);
    c = mix(c, INK, hatch(L.y * 4., N.y > .5 ? .35 : .55) * .8);
  }
  c = mix(c, fogc, smoothstep(80., 210., ds) * .8);
  o = vec4(c, 1.);
}
