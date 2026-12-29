//@vertex
in vec2 a;
uniform vec4 r;
uniform float h;
out vec2 u, f;
void main() {
  u = vec2(a.x, 1. - a.y);
  f = a;
  vec2 q = vec2(r.x + a.x * r.z, r.y + a.y * r.w);
  gl_Position = vec4(q * 2. - 1., 0., 1.);
}

//@fragment
//@include noise
//@include engraving
in vec2 u, f;
uniform sampler2D s;
uniform float ink, col, t;
void main() {
  vec4 q = texture(s, u);
  if (q.a < .02) {
    o = vec4(0);
    return;
  }
  vec3 c = q.rgb / q.a;
  float l = dot(c, vec3(.35, .5, .15));
  vec2 cell = floor(u * vec2(170., 123.));
  float rn = h1(cell);
  float line = smoothstep(.34, .12, l);
  float drawn = smoothstep(-.02, .03, ink * 1.25 - f.x - (ns(f * 7.) - .5) * .3);
  vec4 sk = vec4(TEAL, 1.) * line * .42 * drawn * q.a;
  float up = step(cell.y / 123. + rn * .10 - .05, 1. - 0.) *
             step(1. - col * 1.15, cell.y / 123. + rn * .08);
  float edge = step(1. - col * 1.15 - .03, cell.y / 123. + rn * .08) * (1. - up);
  vec3 win = c + SAF * .35 * smoothstep(.55, .8, c.r) * smoothstep(.35, .0, c.b) *
                     (.5 + .5 * sin(t * 2. + rn * 9.)) * step(.95, col);
  vec4 full = vec4(win, 1.) * q.a;
  o = mix(sk, full, up);
  if (edge > .5 && col > .01)
    o = vec4(SAF, 1.) * q.a;
}
