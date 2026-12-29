const vec3 INK = vec3(.024, .113, .129), TEAL = vec3(.059, .239, .243), SAF = vec3(.949, .663, 0.),
           TER = vec3(.851, .349, .239), SAND = vec3(.965, .922, .867), STONE = vec3(.90, .70, .36);
float h1(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float ns(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x),
             f.y);
}
