//@vertex
in vec2 a;
uniform mat4 m;
uniform vec4 r;
uniform float t, wing, rot, amp;
out vec2 u;
out float sh;
const float A = .6093; // picture height / width
void main() {
  u = a;
  vec2 q = vec2(a.x, a.y * A);
  sh = 1.;
  float b = t * 2.3;
  if (wing > .5) {
    vec2 S = vec2(.402, .364), E = vec2(.526, .384), g = E - S;
    float d = length(q - S - clamp(dot(q - S, g) / dot(g, g), 0., 1.) * g);
    float w = smoothstep(.012, .15, d);
    vec2 P = vec2(.43, .372);
    vec2 v = q - P;
    float an = amp * (.10 + .27 * sin(b - length(v) * .9)) * w;
    float fs = 1. - amp * w * (.10 - .10 * sin(b - .5));
    v.y *= fs;
    v = mat2(cos(an), sin(an), -sin(an), cos(an)) * v;
    q = P + v;
    sh = 1. - .2 * amp * w * max(0., sin(b - length(v) * .9));
  }
  float tail = smoothstep(.58, 1., a.x) * smoothstep(.56, .70, a.y) * (1. - wing);
  q.y += tail * sin(t * 1.7 - a.x * 7.) * .028;
  q.x += tail * cos(t * 1.7 - a.x * 5.) * .012;
  float hd = (1. - smoothstep(.02, .34, a.x)) * (1. - wing);
  q.y += hd * sin(t * 1.15) * .016;
  float far = (1. - smoothstep(-.02, .17, a.x)) * (1. - wing);
  q.y -= far * (.012 + .02 * sin(b));
  float legs = smoothstep(.76, 1., a.y) * (1. - smoothstep(.72, .8, a.x)) * (1. - wing);
  q.x += legs * sin(t * 1.15 + a.x * 4.) * .014;
  q = mix(vec2(a.x, a.y * A), q, wing > .5 ? 1. : amp);
  q.y += amp * .016 * sin(b + 2.4);
  vec2 c = vec2(q.x - .5, .5 * A - q.y);
  c = mat2(cos(rot), sin(rot), -sin(rot), cos(rot)) * c;
  gl_Position = m * vec4(r.x + c.x * r.w, r.y + c.y * r.w, r.z, 1.);
}

//@fragment
in vec2 u;
in float sh;
uniform sampler2D s;
uniform float al;
uniform vec4 c;
void main() {
  vec4 q = texture(s, u);
  q.rgb *= sh;
  q.rgb = mix(q.rgb, c.rgb * q.a, c.a);
  o = q * al;
}
