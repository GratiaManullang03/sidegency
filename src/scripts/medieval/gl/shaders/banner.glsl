//@vertex
in vec2 a;
uniform mat4 m;
uniform vec4 r;
uniform float w, t, fl;
out vec2 u;
out vec3 P;
void main() {
  u = vec2(fl > .5 ? 1. - a.x : a.x, 1. - a.y);
  float k = smoothstep(.13, .3, u.x) * smoothstep(.1, .5, u.y) * w;
  vec3 p = vec3(r.x + a.x * r.w, r.y, r.z);
  P = p;
  p.x += k * sin(t * 2.1 + u.y * 5. + r.z) * .05;
  p.z += k * sin(t * 2.7 + u.x * 6. + u.y * 3. + r.z * 2.) * .12;
  p.y += a.y * w;
  gl_Position = m * vec4(p, 1.);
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
