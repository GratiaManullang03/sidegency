//@vertex
in vec2 a;
out vec2 u;
void main() {
  u = a;
  gl_Position = vec4(a * 2. - 1., 0., 1.);
}

//@fragment
//@include noise
//@include engraving
in vec2 u;
uniform sampler2D s;
uniform vec2 res, im, foc;
uniform vec4 box;
uniform float open, zoom;
void main() {
  vec2 P = (u - .5) * res / res.y;
  float w = mix(.0, 1.05 * max(1., res.x / res.y), open),
        y0 = mix(-.36, -.5, smoothstep(0., .35, open)), k = w * .23,
        sp = mix(-.02, .45, smoothstep(0., .9, open));
  float d = arch(vec2(P.x, P.y - y0), vec3(w, max(.001, sp - y0 - w * .55), k + .001));
  float aa = 1.5 / res.y;
  if (d > .05)
    discard;
  vec2 q = (gl_FragCoord.xy - box.xy) / box.zw;
  float A = box.z / box.w, B = im.x / im.y;
  vec2 sc = A < B ? vec2(A / B, 1.) : vec2(1., B / A);
  sc /= zoom;
  vec2 t = foc * (1. - sc) + q * sc;
  vec3 c = texture(s, vec2(t.x, 1. - t.y)).rgb;
  float rim = .016 + .02 * open;
  vec3 g = mix(vec3(.55, .36, .08), SAF, smoothstep(rim, .0, -d));
  c = mix(g, c, smoothstep(rim - aa, rim + aa, -d));
  c = mix(c, INK, smoothstep(.0035, .0015, abs(-d - rim)));
  float al = smoothstep(aa, -aa, d);
  float sh = (1. - al) * smoothstep(.05, .0, d) * .30 * smoothstep(0., .08, w);
  o = vec4(c * al + INK * sh, al + sh);
}
