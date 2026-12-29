//@vertex
in vec2 a;
uniform mat4 m;
uniform vec3 G;
uniform float an, sd, z;
out vec2 p;
out float nl;
void main() {
  float H = 1.05;
  p = vec2(a.x * G.x, a.y * H);
  float r = G.x - p.x;
  vec3 q = vec3(sd * (G.x - r * cos(an)), p.y, z - r * sin(an));
  nl = an;
  gl_Position = m * vec4(q, 1.);
}

//@fragment
//@include noise
//@include engraving
in vec2 p;
in float nl;
uniform vec3 G;
uniform float sd;
void main() {
  float d = arch(p, G);
  if (d > 0.)
    discard;
  float pl = p.x / .071, i = floor(pl), f = fract(pl);
  float gr = ns(vec2(p.x * 60., p.y * 5. + i * 7.));
  vec3 c = mix(vec3(.50, .27, .13), vec3(.72, .43, .20), h1(vec2(i, 2.)) * .6 + gr * .5);
  float lit = .72 - .35 * nl;
  c = mix(c, INK,
          hatch(p.x * 14. + gr * .35 + ns(vec2(i, p.y * 3.)) * .4, clamp(.78 - lit, .05, .8)));
  float e = fwidth(pl);
  c = mix(c, INK, smoothstep(.05 + e, .02, min(f, 1. - f)));
  float by = min(abs(p.y - .2), abs(p.y - .62));
  float tp = .030 * (1. - .35 * smoothstep(.25, .0, p.x));
  float ir = smoothstep(tp + .003, tp, by) * step(.045, p.x);
  c = mix(c, vec3(.055, .16, .18), ir);
  c = mix(c, vec3(.30, .44, .42), ir * ln(p.x * 30., .2) * .5);
  vec2 sq = vec2(mod(p.x - .03, .075) - .0375, by);
  float st = smoothstep(.013, .010, length(sq)) * step(.05, p.x);
  c = mix(c, SAF, st);
  c = mix(c, INK, smoothstep(.003, .0, abs(length(sq) - .013)) * step(.05, p.x));
  float rg = abs(length(p - vec2(.075, .40)) - .036);
  c = mix(c, INK, smoothstep(.015, .011, rg));
  c = mix(c, SAF, smoothstep(.009, .006, rg));
  c = mix(c, INK, smoothstep(-.030, -.022, d));
  c = mix(c, SAF * .9, smoothstep(.004, .002, abs(d + .026)));
  c = mix(c, INK, smoothstep(.010, .004, p.x));
  o = vec4(c, 1.);
}
