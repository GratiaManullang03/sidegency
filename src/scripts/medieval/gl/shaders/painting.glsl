//@vertex
in vec2 a;
out vec2 u;
void main() {
  u = vec2(a.x, 1. - a.y);
  gl_Position = vec4(a * 2. - 1., 0., 1.);
}

//@fragment
//@include noise
//@include engraving
in vec2 u;
uniform sampler2D s;
uniform float p;
void main() {
  vec2 N = vec2(164., 104.);
  vec2 c0 = floor(u * N);
  float r = h1(c0 + 3.), n = ns(c0 * .055 + 4.);
  float d = length((c0 / N - vec2(.42, .42)) * vec2(1.3, 1.));
  float g = clamp((p * 1.56 - d * .62 - n * .26 - r * .05) / .62, 0., 1.);
  if (g <= 0.)
    discard;
  float L = g * 5.2, l = floor(L), f = smoothstep(.55, 1., fract(L));
  vec2 a = N * exp2(l), b = a * 2.;
  vec2 dx = dFdx(u), dy = dFdy(u);
  vec3 A = textureGrad(s, (floor(u * a) + .5) / a, vec2(1. / a.x, 0.), vec2(0., 1. / a.y)).rgb,
       B = textureGrad(s, (floor(u * b) + .5) / b, vec2(1. / b.x, 0.), vec2(0., 1. / b.y)).rgb;
  vec3 c = mix(A, B, f);
  vec2 q = abs(fract(u * a) - .5);
  float gap = smoothstep(.40, .48, max(q.x, q.y)) * (1. - smoothstep(0., 2.4, L));
  c = mix(c, c * .72, gap);
  c = mix(c, textureGrad(s, u, dx, dy).rgb, smoothstep(3.6, 5., L));
  float al = smoothstep(0., .5, L);
  o = vec4(c * al, al);
}
