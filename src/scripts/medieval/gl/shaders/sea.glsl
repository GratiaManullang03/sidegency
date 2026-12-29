//@vertex
in vec2 a;
uniform mat4 m;
uniform vec4 r;
out vec3 P;
void main() {
  P = vec3(mix(r.x, r.y, a.x), 0., mix(r.z, r.w, a.y));
  gl_Position = m * vec4(P, 1.);
}

//@fragment
//@include noise
//@include engraving
in vec3 P;
uniform float t, sc;
uniform vec3 eye, rose, fogc;
void main() {
  vec2 p = P.xz * sc;
  float d = length(P - eye) * sc;
  vec2 q = p + vec2(t * .22, 0.);
  float w = ns(q * vec2(.35, 1.1)) * 1.2 + ns(q * vec2(.9, 2.6) + t * .18) * .5 +
            .18 * sin(p.x * .6 + t * .7 + p.y * .3);
  float far = smoothstep(8., 60., d);
  vec3 c;
  float k = hatch(p.y * 1.1 + w * 1.5, mix(.34, .18, far));
  float br = smoothstep(.35, .6, ns(q * vec2(1.3, 5.) + 3.));
  vec3 b = mix(SAND, vec3(.93, .83, .66), ns(p * .12) * .8);
  c = mix(b, TEAL, k * br * .62 * (1. - far * .75));
  vec2 z = (P.xz - rose.xy);
  float R = length(z), an = atan(z.y, z.x);
  float ray = abs(sin(an * 8.)) * R;
  float lw = fwidth(ray) * 1.1 + .03;
  c = mix(c, mix(TER, TEAL, step(.5, fract(an * 4. / 3.14159))),
          smoothstep(lw, lw * .3, ray) * .5 * smoothstep(rose.z, rose.z * 1.6, R));
  float s8 = abs(fract(an * 8. / 6.28318 + .5) - .5) * 2.;
  float st = rose.z * (.22 + .78 * pow(1. - s8, 1.6) *
                                 (mod(floor(an * 8. / 6.28318 + .5), 2.) < .5 ? 1. : .62));
  float ea = fwidth(R);
  c = mix(c, mix(TEAL, SAF, step(.5, fract(an * 8. / 6.28318 + .5))),
          smoothstep(ea, -ea, R - st));
  c = mix(c, INK, smoothstep(ea * 1.6, 0., abs(R - st)) * .9);
  c = mix(c, TER, smoothstep(ea, -ea, abs(R - rose.z * 1.12) - rose.z * .025));
  c = mix(c, fogc, smoothstep(55., 190., d));
  o = vec4(c, 1.);
}
