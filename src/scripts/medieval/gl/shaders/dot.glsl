//@vertex
in vec2 a;
uniform mat4 m;
uniform vec4 r;
uniform float asp;
out vec2 p;
void main() {
  p = a * 2. - 1.;
  vec4 c = m * vec4(r.xyz, 1.);
  vec4 e = m * vec4(r.xyz + vec3(0, r.w, 0), 1.);
  float k = length(e.xy - c.xy);
  c.xy += p * vec2(k * asp, k);
  gl_Position = c;
}

//@fragment
//@include noise
//@include engraving
in vec2 p;
uniform vec4 c;
uniform float id;
void main() {
  float d = length(p) + (ns(p * 2.3 + id * 17.) - .5) * .5;
  if (d > .8)
    discard;
  float e = smoothstep(.62, .68, d);
  o = vec4(mix(c.rgb, INK, e * .22), 1.) * c.a;
}
