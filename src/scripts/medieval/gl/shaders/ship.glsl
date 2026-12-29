//@vertex
in vec2 a;
uniform mat4 m;
uniform vec4 r;
uniform float t, tl;
out vec2 u;
void main() {
  u = vec2(a.x, 1. - a.y);
  float b = sin(t * 1.1) * .035;
  vec2 c = vec2(a.x - .5, a.y * .8 - .07);
  c = mat2(cos(b), sin(b), -sin(b), cos(b)) * c;
  c.y += sin(t * 1.5) * .012;
  gl_Position =
      m * vec4(r.x + c.x * r.w, r.y + c.y * r.w * cos(tl), r.z - c.y * r.w * sin(tl), 1.);
}

//@fragment
in vec2 u;
uniform sampler2D s;
void main() {
  if (u.y > .915 + .012 * sin(u.x * 42.))
    discard;
  o = texture(s, u);
}
