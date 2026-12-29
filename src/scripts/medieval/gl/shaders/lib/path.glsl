float px(float z) {
  return .95 * sin(z * .36) * smoothstep(.4, 5., z);
}
float hgt(vec2 p) {
  float x = p.x - px(p.y), d = max(0., abs(x) - .5);
  float h = -1.35 * smoothstep(0., 14., p.y) - 1.5 * (1. - exp(-d * d * .022));
  h += (ns(p * .55 + 7.) - .45) * .55 * smoothstep(.2, 3.5, d) * smoothstep(-1., 2., p.y);
  h += (ns(p * 2.3) - .5) * .10 * smoothstep(.05, .7, d);
  return h;
}
