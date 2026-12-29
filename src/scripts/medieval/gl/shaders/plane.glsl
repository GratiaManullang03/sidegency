//@vertex
in vec2 a;
uniform mat4 m;
uniform vec4 r;
uniform float h, fl;
out vec2 u;
void main() {
  u = vec2(fl > .5 ? 1. - a.x : a.x, 1. - a.y);
  gl_Position = m * vec4(r.x + a.x * r.w, r.y + a.y * h, r.z, 1.);
}

//@fragment
in vec2 u;
uniform sampler2D s;
uniform vec4 c;
uniform float al;
void main() {
  vec4 q = texture(s, u);
  q.rgb = mix(q.rgb, c.rgb * q.a, c.a);
  o = q * al;
}
