//@vertex
in vec2 a;
uniform mat4 m;
uniform float z, t, big;
out vec2 p;
void main() {
  p = vec2((a.x * 2. - 1.) * .98, a.y * 2.3) * (1. + big);
  gl_Position = m * vec4(p, z + .02 * sin(p.x * 6. + t) * (1. - a.y), 1.);
}

//@fragment
//@include noise
//@include engraving
in vec2 p;
uniform float flat_;
void main() {
  float C = .0245;
  vec2 q = floor(p / C), f = abs(fract(p / C) - .5);
  vec3 c = SAND;
  float ax = abs(q.x + .5), e = 37.5 - ax;
  float bt = q.y - 3.;
  float zz = abs(mod(q.x + 7., 14.) - 7.);
  float zy = abs(mod(q.y + 7., 14.) - 7.);
  if (e < 9.)
    c = e < 7. - zy * .0 && e < zy + 1. ? TER : TEAL;
  if (abs(e - 9.) < .9)
    c = SAF;
  if (bt < 9.) {
    c = bt < zz + 1. ? TER : TEAL;
    if (abs(bt - 9.) < .9 || bt > 8.)
      c = SAF;
  }
  float px = C / max(fwidth(p.x), 1e-6);
  float gap = smoothstep(.40, .47, max(f.x, f.y)) * smoothstep(3., 9., px) * (1. - flat_);
  c = mix(c, c * vec3(.76, .69, .60), gap);
  {
    vec2 g = fract(p / C);
    float od = mod(q.x + q.y, 2.);
    float v = od > .5 ? g.x : g.y, al = od > .5 ? g.y : g.x;
    float n = smoothstep(8., 24., px) * (1. - flat_);
    float sh = .80 + .20 * sqrt(max(0., 1. - pow(abs(al - .5) * 2., 3.)));
    sh *= 1. - .10 * ln(v * 4., .35) - .05 * od;
    c *= mix(1., sh, n);
  }
  o = vec4(c, 1.);
}
