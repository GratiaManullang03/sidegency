//@vertex
in vec2 a;
uniform mat4 m;
uniform vec3 G;
uniform vec2 zr;
out vec3 P;
out float l;
void main() {
  float R = G.x + G.z, top = acos(G.z / R), L = R * top, S = G.y + L, s = a.x * 2. * S;
  vec2 q;
  float t = s < S ? s : 2. * S - s;
  if (t < G.y)
    q = vec2(-G.x, t);
  else {
    float b = (t - G.y) / R;
    q = vec2(-(R * cos(b) - G.z), G.y + R * sin(b));
  }
  if (s > S)
    q.x = -q.x;
  l = t;
  P = vec3(q, mix(zr.x, zr.y, a.y));
  gl_Position = m * vec4(P, 1.);
}

//@fragment
//@include noise
//@include engraving
in vec3 P;
in float l;
uniform float t, kind, open;
void main() {
  vec2 b = wall(vec2(-P.z, l), kind > .5 ? vec2(.16, .09) : vec2(.42, .2), kind > .5 ? .006 : .010);
  float z = -P.z, cell = 1.55, k = (fract((z - .95) / cell + .5) - .5) * cell;
  float fl = .93 + .07 * sin(t * 9. + floor(z / cell) * 2.) * sin(t * 5.3);
  float lum = exp(-(k * k * 1.5 + pow(l - 1.05, 2.) * 1.1)) * fl;
  float end = smoothstep(4., 9.4, z);
  lum = max(lum, end * .75);
  if (kind > .5)
    lum = .28 + .55 * open * smoothstep(0., .3, z);
  float rib = smoothstep(.15, .13, abs(k + 0. * l));
  if (kind > .5)
    rib = 0.;
  vec3 base = kind > .5 ? mix(vec3(.80, .40, .24), vec3(.62, .27, .18), b.y)
                        : mix(STONE, vec3(.72, .52, .27), b.y);
  float lit = clamp(lum * 1.05 + (b.y - .5) * .22 + rib * .12, 0., 1.);
  vec3 sh = vec3(.045, .17, .18);
  vec3 c = mix(sh, base * (.75 + .4 * lit), smoothstep(.10, .5, lit));
  float ink = max(b.x * (1. - rib), hatch(rib > .5 ? l * 3. : (-P.z * 2.2 + l * 1.4),
                                          clamp(.92 - lit * 1.15, 0., .9)));
  ink = max(ink, smoothstep(.022, .006, abs(abs(k) - .14)) * step(kind, .5));
  if (rib > .5)
    ink = max(ink, 1. - smoothstep(.004, .012, abs(fract(l / .21) - .5) * .21 - .0 + .0));
  c = mix(c, INK, ink * .92);
  o = vec4(c, 1.);
}
