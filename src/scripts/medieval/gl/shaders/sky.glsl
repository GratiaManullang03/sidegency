//@vertex
in vec2 a;
uniform vec4 r;
out vec2 u;
void main() {
  u = r.xy + vec2(a.x, 1. - a.y) * r.zw;
  gl_Position = vec4(a * 2. - 1., 0., 1.);
}

//@fragment
in vec2 u;
uniform sampler2D s;
void main() {
  o = texture(s, u);
}
