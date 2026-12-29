//@vertex
in vec2 a;
uniform mat4 m;
out vec2 p;
void main() {
  p = vec2((a.x * 2. - 1.) * 1.05, a.y * 2.35 - .02);
  gl_Position = m * vec4(p, -.32, 1.);
}

//@fragment
//@include noise
//@include engraving
in vec2 p;
uniform vec3 G, H;
uniform float t, open;
void main() {
  float d = arch(p, G);
  if (d < 0. || arch(p, H) > .03)
    discard;
  float ring = .12, ang = p.y > G.y ? atan(p.y - G.y, abs(p.x) + G.z) * (G.x + G.z) + G.y : p.y;
  float fl = .94 + .06 * sin(t * 9.) * sin(t * 5.3);
  vec2 T = vec2(abs(p.x) - .76, p.y - .84);
  float lum = exp(-dot(T, T) * 5.) * fl * .95 + .12 + open * .30 * exp(-d * 5.);
  vec2 b = d < ring ? wall(vec2(d * .9 + .02, ang), vec2(ring * 1.2, .11), .005)
                    : wall(p, vec2(.30, .13), .006);
  float lit = clamp(lum + (b.y - .5) * .2 + (d < ring ? .14 : 0.), 0., 1.);
  vec3 k = mix(vec3(.045, .17, .18), mix(STONE, vec3(.72, .52, .27), b.y) * (.75 + .4 * lit),
               smoothstep(.10, .6, lit));
  float ink = max(b.x, hatch(p.y * 6. + p.x * 2., clamp(.9 - lit * 1.1, 0., .88)));
  if (d < ring)
    ink = max(ink, max(smoothstep(.012, .004, d), smoothstep(ring - .012, ring - .004, d)));
  o = vec4(mix(k, INK, ink * .92), 1.);
}
