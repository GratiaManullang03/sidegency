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
uniform vec2 res, M;
uniform float t, heat;
void main() {
  vec2 p = u * res / 150.;
  p.x += (M.x / 150. - res.x / 300.) * .03;
  float H = 1.28, r = floor(p.y / H);
  vec2 q = vec2(p.x, p.y - r * H);
  float bay = 5.2, bx = mod(p.x + .4, bay);
  vec3 c = vec3(.05, .06, .07);
  float ink = 0., glow = 0.;
  vec2 m = M / 150.;
  float d = length(p - m);
  float fl = .95 + .05 * sin(t * 11.) * sin(t * 7.);
  float l = .13 + .95 * exp(-d * d * .075) * fl;
  float x = q.x, w = 0., id = 0.;
  float cell = floor(x / 1.04);
  float fx = x - cell * 1.04;
  float s = h1(vec2(cell, r));
  float a1 = .13 + .09 * s, a2 = a1 + .10 + .10 * h1(vec2(cell, r + 9.)),
        a3 = a2 + .12 + .08 * h1(vec2(cell, r + 19.)), a4 = a3 + .10 + .08 * s,
        a5 = min(a4 + .14, .93);
  float b0, b1;
  if (fx < a1) {
    b0 = 0.;
    b1 = a1;
    id = 1.;
  } else if (fx < a2) {
    b0 = a1;
    b1 = a2;
    id = 2.;
  } else if (fx < a3) {
    b0 = a2;
    b1 = a3;
    id = 3.;
  } else if (fx < a4) {
    b0 = a3;
    b1 = a4;
    id = 4.;
  } else if (fx < a5) {
    b0 = a4;
    b1 = a5;
    id = 5.;
  } else {
    b0 = a5;
    b1 = 1.04;
    id = 6.;
  }
  float k = h1(vec2(cell * 7. + id, r * 3. + id));
  float hh = .72 + .36 * k;
  float bw = b1 - b0;
  float g = (fx - b0) / bw;
  if (q.y > .10 && q.y < .10 + hh) {
    vec3 bc = k < .28   ? TEAL * 1.25
              : k < .5  ? TER * .92
              : k < .68 ? SAF * .9
              : k < .84 ? vec3(.42, .22, .13)
                        : SAND * .86;
    float sh = .45 + .55 * sin(g * 3.14159);
    c = bc * sh;
    float by = (q.y - .10) / hh;
    float band = step(abs(by - .82), .025) + step(abs(by - .18), .025) + step(abs(by - .70), .008);
    c = mix(c, k > .5 && k < .68 ? TEAL : SAF, min(band, 1.) * .85);
    float em = smoothstep(.030, .024, length(vec2((g - .5) * bw, (by - .48) * hh)));
    c = mix(c, SAND, em * step(.55, fract(k * 13.)));
    ink = max(smoothstep(.012, .004, min(g, 1. - g) * bw),
              hatch(q.y * 9. + g * 1.5 + k * 4., clamp(.85 - l * .9 - sh * .18, .0, .8)));
    if (k > .93 || (heat > 0. && fract(k * 57.) > .86))
      glow = heat;
  } else
    c = vec3(.03, .05, .06);
  if (q.y < .10) {
    c = vec3(.50, .29, .14);
    ink = max(hatch(p.y * 14. + ns(vec2(p.x * 1.5, p.y * 9.)) * 1.2, clamp(.9 - l, .1, .8)),
              smoothstep(.082, .095, q.y) + smoothstep(.016, .004, q.y));
  }
  if (bx < .22) {
    c = vec3(.46, .26, .13) * (.7 + .5 * sin(bx / .22 * 3.14));
    ink = max(hatch(p.x * 16. + ns(vec2(p.x * 9., p.y * 1.4)) * 1.1, clamp(.9 - l, .1, .8)),
              smoothstep(.02, .006, min(bx, .22 - bx)));
    glow = 0.;
  }
  vec3 lit = c * mix(vec3(.30, .42, .46), vec3(1.12, .98, .78), smoothstep(.12, .75, l));
  lit = mix(vec3(.050, .075, .085), lit, smoothstep(.03, .55, l));
  c = mix(lit, INK * .6, clamp(ink, 0., 1.) * .88);
  c += SAF * glow * .55 * (.7 + .3 * sin(t * 3. + k * 20.));
  vec3 E = vec3(.122, .137, .149);
  c = mix(E, c, smoothstep(0., .10, u.y) * smoothstep(1., .90, u.y));
  o = vec4(c, 1.);
}
