//@vertex
in vec2 a;
uniform mat4 m;
uniform vec4 r;
uniform float sd, t;
out vec2 u;
void main() {
  u = vec2(sd > 0. ? a.x : 1. - a.x, 1. - a.y);
  float b = (1. - a.y);
  vec3 p = vec3(r.x + sd * -.05 * b * (1. + sin(t * 1.6 + a.x * 4. + r.z)), r.y + a.y * .98,
                r.z - (a.x - .5) * .5);
  p.x -= sd * (.5 - a.x) * -.0;
  gl_Position = m * vec4(p, 1.);
}

//@fragment
in vec2 u;
uniform sampler2D s;
void main() {
  o = texture(s, u);
  o.rgb *= .92;
}
