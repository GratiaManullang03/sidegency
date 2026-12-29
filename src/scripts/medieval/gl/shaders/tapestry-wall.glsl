//@vertex
in vec2 a;
out vec2 u;
void main() {
  u = a;
  gl_Position = vec4(a * 2. - 1., 0., 1.);
}

//@fragment
//@include noise
//@include engraving
in vec2 u;
uniform vec2 res, L1, L2;
uniform float t, dim;
void main() {
  vec2 p = u * res / 420.;
  vec2 b = wall(p, vec2(.27, .118), .004);
  float f1 = .93 + .07 * sin(t * 9.) * sin(t * 5.3),
        f2 = .93 + .07 * sin(t * 8. + 2.) * sin(t * 6.1);
  float l = .10 + .62 * exp(-dot(p - L1 / 420., p - L1 / 420.) * .9) * f1 +
            .62 * exp(-dot(p - L2 / 420., p - L2 / 420.) * .9) * f2;
  l *= dim;
  l += (b.y - .5) * .17;
  vec3 c = mix(vec3(.045, .19, .20), vec3(.12, .36, .34), smoothstep(.08, .42, l));
  c = mix(c, vec3(.72, .54, .26), smoothstep(.38, .85, l));
  c = mix(c, INK,
          max(b.x * .85, hatch((p.x * .55 + p.y) * 13. + ns(p * 4.) * .35 + b.y * 3.,
                               clamp(.78 - l * 1.1, 0., .72)) *
                             .6));
  vec3 T = TEAL;
  c = mix(T, c, smoothstep(0., .16, u.y) * smoothstep(1., .86, u.y));
  o = vec4(c, 1.);
}
