//@vertex
in vec2 a;
uniform mat4 m;
out vec2 u, p;
void main() {
  u = vec2(a.x, 1. - a.y);
  p = vec2((u.x * 1364. - 684.) / 136.4, (864. - u.y * 988.) / 136.4);
  gl_Position = m * vec4(p, 0., 1.);
}

//@fragment
//@include noise
//@include engraving
in vec2 u, p;
uniform sampler2D s;
uniform vec3 G;
void main() {
  float d = arch(p, G);
  if (d < 0.)
    discard;
  vec4 q = texture(s, u);
  float mag = 1. / (fwidth(u.x) * 1364.);
  float cr = clamp((mag - 1.2) * .3, 0., .45);
  vec4 bl = texture(s, u, 2.2);
  q.rgb = clamp(q.rgb + (q.rgb - bl.rgb) * cr, 0., 1.) * q.a;
  float n = smoothstep(1.4, 2.8, mag);
  if (n > 0. && p.y > -.05) {
    vec3 c;
    float ang = p.y > G.y ? atan(p.y - G.y, abs(p.x) + G.z) * (G.x + G.z) + G.y : p.y;
    float ring = .135;
    if (d < ring) {
      vec2 w = wall(vec2(d * .9 + .02, ang), vec2(ring * 1.2, .105), .006);
      float lit = .62 + .3 * w.y - .25 * smoothstep(0., ring, d) + .12 * p.y;
      c = mix(STONE * 1.02, INK, max(w.x, hatch(d * 9. + ang * .6, clamp(.75 - lit, 0., 1.))));
      c = mix(c, INK, max(smoothstep(.012, .004, d), smoothstep(ring - .012, ring - .004, d)));
    } else {
      vec2 w = wall(p, vec2(.17, .075), .005);
      float lit = .45 + .35 * w.y + .1 * ns(p * 5.);
      c = mix(mix(STONE, vec3(.62, .50, .29), w.y * .6), INK,
              max(w.x, hatch(p.y * 7. + ns(p * 6.) * .5, clamp(.82 - lit, 0., 1.))));
    }
    n *= smoothstep(.795, .775, abs(p.x)) * smoothstep(1.25, 1.19, p.y);
    q.rgb = mix(q.rgb, c * q.a, n);
  }
  o = q;
}
