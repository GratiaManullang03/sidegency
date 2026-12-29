//@vertex
//@include noise
//@include path
in vec2 a;
uniform mat4 m;
uniform vec2 zr;
out vec3 w;
out float up;
void main() {
  float z = mix(zr.x, zr.y, a.y);
  float s = a.x * 2. - 1.;
  float x = px(z) + sign(s) * pow(abs(s), 2.2) * 26.;
  vec2 p = vec2(x, z);
  float h = hgt(p);
  w = vec3(x, h, z);
  gl_Position = m * vec4(w, 1.);
  up = (hgt(p + vec2(-.3, -.1)) - h) * 2.;
}

//@fragment
//@include noise
//@include engraving
//@include path
in vec3 w;
in float up;
uniform float front;
void main() {
  vec2 p = w.xz;
  float x = p.x - px(p.y), n = ns(p * 1.7), n2 = ns(p * 5.);
  float light = clamp(.45 - up * 1.6 + (n - .5) * .7, 0., 1.);
  vec3 c = mix(vec3(.05, .25, .25),
               mix(vec3(.10, .42, .37), vec3(.26, .62, .49), smoothstep(.55, .95, light)),
               smoothstep(.15, .6, light));
  float k = hatch(p.y * 1.5 + w.y * 2.6 + n * .45 + n2 * .10, mix(.80, .20, light));
  k *= mix(1., smoothstep(.22, .42, ns(vec2(x * 2.4 + n * 2., p.y * 9.))), .75 * light + .2);
  c = mix(c, INK, k);
  float gold = smoothstep(.70, .80, ns(p * .9 + 20.)) * smoothstep(.4, .7, light);
  c = mix(c, mix(vec3(.86, .72, .36), INK, k), gold * .75);
  float half_ = .40 + .05 * ns(vec2(p.y * 2., 1.));
  float e = abs(x) - half_ + (n2 - .5) * .13;
  float aa = fwidth(x);
  vec2 b = wall(vec2(x, p.y), vec2(.27, .15), .012);
  float lit = .55 + .4 * b.y - .35 * smoothstep(.1, .45, abs(x));
  vec3 st = mix(mix(STONE * 1.04, vec3(.70, .50, .24), b.y * .7), INK,
                max(b.x, hatch(p.y * 4. + n2 * .4, clamp(.72 - lit, 0., .8))));
  c = mix(c, INK, smoothstep(.09 + aa, .0, e));
  c = mix(c, st, smoothstep(aa, -aa, e));
  float fog = smoothstep(9., 30., abs(x)) * .55;
  c = mix(c, vec3(.07, .29, .30), fog);
  float al = 1.;
  if (front > .5)
    al = smoothstep(.0, .05,
                    p.y - (ns(vec2(p.x * 7., 3.)) * .5 + .03) * smoothstep(.42, .75, abs(x)));
  o = vec4(c * al, al);
}
