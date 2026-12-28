/**
 * The attention film, drawn with points (WebGL2, no library).
 *
 * Every point's place is a pure function of its random seeds, the clock and
 * the scroll, so nothing is simulated: the film runs the same forwards and
 * backwards, and costs the CPU next to nothing.
 *
 * Scenes: 0 a scattered crowd, 1 an eye that follows the visitor, 2 a beam
 * that a prism splits into the four services, 3 the four rays growing as one.
 */
export const FILM_VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location=0) in vec4 a;
layout(location=1) in vec4 b;
uniform float uTime, uScene, uAspect, uDpr, uNight, uBlink, uTall, uHeight;
uniform vec2 uPointer, uGaze;
uniform float uPresence;
out vec4 vColor;

const float PI = 3.14159265;

/* The site's spectrum, red to violet. */
vec3 spectrum(float h) {
  vec3 c0 = vec3(.976,.263,.208), c1 = vec3(.996,.525,.059), c2 = vec3(.965,.784,.208);
  vec3 c3 = vec3(.243,.761,.373), c4 = vec3(.184,.482,.937), c5 = vec3(.518,.318,.890);
  float x = clamp(h, 0., 1.) * 5.;
  vec3 c = mix(c0, c1, smoothstep(0., 1., x));
  c = mix(c, c2, smoothstep(1., 2., x));
  c = mix(c, c3, smoothstep(2., 3., x));
  c = mix(c, c4, smoothstep(3., 4., x));
  return mix(c, c5, smoothstep(4., 5., x));
}

/* Smooth drift without a noise texture. */
vec2 drift(vec2 p, float t) {
  return vec2(
    sin(p.y * 2.3 + t * .31) + sin(p.y * 4.1 - p.x * 1.7 + t * .23) * .5,
    cos(p.x * 2.1 - t * .27) + cos(p.x * 3.7 + p.y * 2.3 - t * .19) * .5);
}

float lid(float x, float w, float h) {
  float k = clamp(1. - (x * x) / (w * w), 0., 1.);
  return h * pow(k, .82);
}

/* Along the beam (l) and across it (c), turned to run down on a phone. */
vec2 place(float l, float c) {
  return uTall > .5 ? vec2(c, -.3 - l) : vec2(l, c - .2);
}

void main() {
  float t = uTime;
  float halfW = uAspect;
  vec3 ink = mix(vec3(.047,.055,.071), vec3(.93,.95,1.), uNight);
  float size = mix(1.1, 2.5, b.w * b.w);

  /* ---- 0. everywhere ---- */
  vec2 p0 = vec2((a.x * 2. - 1.) * (halfW + .15), a.y * 2.3 - 1.15);
  p0 += drift(p0 * 1.3 + a.zw * .4, t + a.z * 9.) * .05;
  float twinkle = .5 + .5 * sin(t * (.6 + b.y * 1.4) + b.x * 40.);
  vec4 c0 = vec4(mix(ink, spectrum(a.w), step(.9, b.z) ), mix(.22, .85, twinkle * b.w));

  /* ---- 1. the eye ---- */
  float ew = uTall > .5 ? halfW * .88 : min(1., halfW * .57);
  float eh = ew * .5;
  vec2 ec = uTall > .5 ? vec2(0., -.28) : vec2(halfW * .25, -.2);
  float open = 1. - uBlink;
  vec2 q; vec4 c1; float s1 = size;
  vec2 g = uGaze * vec2(ew * .2, eh * .16);
  float ir = eh * .86;
  float ang = a.x * 2. * PI;
  if (b.x < .5) {
    /* Iris: fibres that lean and breathe, one turn of the spectrum. */
    float fibre = floor(a.x * 150.) / 150.;
    float fa = (fibre + (a.w - .5) * .0032) * 2. * PI;
    float reach = .62 + .38 * fract(sin(fibre * 913.7) * 437.5);
    float breathe = .4 + .035 * sin(t * .8);
    float r = mix(breathe, mix(.8, 1., reach), pow(a.y, .8));
    q = vec2(cos(fa), sin(fa)) * r * ir;
    q += vec2(cos(fa + 1.57), sin(fa + 1.57)) * sin(r * 14. + fibre * 60.) * .006;
    q += g;
    c1 = vec4(mix(ink, spectrum(fract(a.x + .02 * sin(t * .3))), .92), .92 * smoothstep(1.02, .7, r) + .28);
  } else if (b.x < .6) {
    /* Limbal ring and pupil edge. */
    float r = b.y < .68 ? 1. + (a.y - .5) * .05 : .4 + .035 * sin(t * .8) - a.y * a.y * .06;
    q = vec2(cos(ang), sin(ang)) * r * ir + g;
    c1 = vec4(ink, .9);
  } else if (b.x < .7) {
    /* Pupil, with a window of light in it. */
    float r = sqrt(a.y) * (.385 + .035 * sin(t * .8));
    q = vec2(cos(ang), sin(ang)) * r;
    float catchLight = smoothstep(.1, .13, length(q - vec2(.13, .15)));
    q = q * ir + g;
    /* By day the window is bare page; at night it is the one lit spot. */
    c1 = vec4(
      mix(ink, vec3(.02,.03,.05), uNight * catchLight),
      mix(.95 * catchLight, mix(.9, .5, catchLight), uNight)
    );
    s1 *= 1.6;
  } else if (b.x < .93) {
    /* Lids: a dense edge that feathers outward, and a crease above. */
    float x = (a.x * 2. - 1.) * ew;
    float upper = step(.36, b.y);
    float feather = pow(a.y, 3.4) * .17 * (1. - .55 * abs(x) / ew);
    float crease = step(.8, b.z) * upper;
    float yU = lid(x, ew, eh * mix(-.72, 1., open));
    float yL = -lid(x, ew, eh * .74);
    q = vec2(x, mix(yL - feather * .6, yU + feather, upper));
    q.y += crease * (lid(x, ew * 1.08, eh * .2) + .035 + (a.w - .5) * .012 - feather);
    c1 = vec4(ink, mix(.92, .4, pow(a.y, 1.6)) * mix(1., .55, crease));
  } else {
    /* Lashes. */
    float n = 46.;
    float k = (floor(a.x * n) + .5) / n * 2. - 1.;
    float x = k * ew * .93;
    float len = ew * (.13 + .06 * fract(sin(k * 71.3) * 91.7)) * a.y;
    float y = lid(x, ew, eh * mix(-.72, 1., open));
    float flip = mix(-.8, 1., open);
    q = vec2(x + k * len * 1.1, y + len * flip * (1. - .35 * abs(k)) + a.y * a.y * .03 * flip);
    c1 = vec4(ink, (1. - a.y * .7) * .9);
  }
  if (b.x < .7) {
    float yU = lid(q.x, ew, eh * mix(-.72, 1., open));
    float yL = -lid(q.x, ew, eh * .74);
    c1.a *= smoothstep(yU + .004, yU - .012, q.y) * smoothstep(yL - .004, yL + .012, q.y);
    /* The upper lid shades the iris. */
    c1.rgb = mix(c1.rgb, ink, (1. - uNight) * .5 * smoothstep(yU - .16, yU, q.y));
  }
  vec2 p1 = q + ec;

  /* ---- 2. the beam and the prism ---- */
  float reachL = uTall > .5 ? .74 : halfW + .1;
  float lPrism = uTall > .5 ? -.28 : -halfW * .06;
  float side = uTall > .5 ? min(.24, halfW * .5) * clamp(uHeight / 800., .62, 1.) : .34;
  float band = min(3., floor(a.w * 4.));
  float inBand = fract(a.w * 4.);
  float hue = (band + inBand) / 4.;
  /* In the prism each service keeps to its own colour. */
  float hueRay = band < .5 ? inBand * .36 : band < 1.5 ? mix(.52, .68, inBand) : band < 2.5 ? mix(.74, .84, inBand) : mix(.92, 1., inBand);
  vec2 p2; vec4 c2; float s2 = size;
  if (b.x < .2) {
    /* The glass: near and far faces, the edges that join them, a haze inside. */
    vec2 A = vec2(0., side * 1.12), B = vec2(side, -side * .72), C = vec2(-side, -side * .72);
    vec2 far = vec2(.1, .075) + uGaze * vec2(.05, .03);
    float e = a.x * 3.;
    float part = b.x / .2;
    vec2 v;
    float strength;
    if (part < .74) {
      vec2 from = e < 1. ? A : e < 2. ? B : C;
      vec2 to = e < 1. ? B : e < 2. ? C : A;
      v = mix(from, to, fract(e));
      float back = step(.46, part);
      /* Points settle on the edge and thin out into the face. */
      v = mix(v, vec2(0., -side * .1), pow(a.y, 9.) * .5);
      v += (vec2(a.z, b.y) - .5) * .009;
      v = v * (1. - .08 * back) + far * back;
      strength = mix(.95, .5, back) * mix(1., .5, pow(a.y, 5.));
    } else if (part < .84) {
      v = e < 1. ? A : e < 2. ? B : C;
      v = mix(v, v * .92 + far, a.y) + (vec2(a.z, b.y) - .5) * .007;
      strength = .6;
    } else {
      float r1 = sqrt(a.x);
      v = A * (1. - r1) + B * r1 * (1. - a.y) + C * r1 * a.y;
      strength = .26;
    }
    p2 = place(lPrism + v.x, v.y);
    c2 = vec4(ink, strength);
  } else {
    float speed = .055 + .05 * a.z;
    float l01 = fract(a.x + t * speed);
    /* On a short phone the beam still starts below the words. */
    float l = mix(uTall > .5 ? max(-.62, 500. / uHeight - 1.3) : -reachL, reachL, l01);
    float d = l - (lPrism + side * .32);
    float enter = l - (lPrism - side * .42);
    float gauss = (a.y + b.y + b.z - 1.5) * .667;
    float width = uTall > .5 ? .026 : .032;
    float cIn = gauss * width + (uTall > .5 ? 0. : enter * -.1) ;
    /* Four clean rays with dark between them. */
    float spread = (band + .5 + (inBand - .5) * .7) / 4.;
    float fan = uTall > .5 ? halfW / .62 : .62 * min(1., 1.6 / halfW);
    float away = max(d, 0.);
    float cOut = (.5 - spread) * 2. * fan * away * (uTall > .5 ? -1. : 1.) + gauss * .02;
    float inside = smoothstep(0., side * .74, enter);
    float cMid = mix(cIn, cOut, inside);
    p2 = place(l, cMid);
    float lit = smoothstep(-.02, side * .5, enter);
    float fade = smoothstep(0., .06, l01) * smoothstep(1., .93, l01);
    c2 = vec4(mix(ink, spectrum(hueRay), lit), mix(.9, .82, lit) * fade);
    s2 *= mix(1., 1.15, lit);
  }

  /* ---- 3. growth ---- */
  float speed3 = .05 + .035 * a.z;
  float x01 = fract(a.x + t * speed3);
  float grow = smoothstep(2.35, 3., uScene);
  float rise = pow(x01, 2.3);
  float left = -halfW - .06, right = halfW + .06;
  float base = uTall > .5 ? -.86 : -.78;
  float top = uTall > .5 ? .02 : .5;
  float mid = mix(base, mix(base, top, rise), grow);
  float thick = (.018 + (uTall > .5 ? .26 : .4) * pow(x01, 1.7) * grow);
  float across = (band + .5 + (inBand - .5) * .86) / 4. - .5;
  float wave = sin(x01 * 7. - t * .5 + band * .7) * .022 * (.25 + x01);
  vec2 p3 = vec2(mix(left, right, x01), mid - across * 2. * thick + wave);
  float lift = 0.;
  vec4 c3 = vec4(spectrum(hue), .84 * smoothstep(0., .05, x01));
  float s3 = size * mix(.9, 1.3, x01);
  if (b.x > .94) {
    /* A few points break upward off the ribbon. */
    float up = fract(b.y + t * (.05 + .06 * b.z));
    p3.y += up * .5 * x01;
    c3.a *= (1. - up) * .9;
  }

  /* ---- between scenes ---- each point leaves in its own time */
  float late = a.z * .55 + b.z * .1;
  float m1 = smoothstep(0., 1., clamp((uScene - late) / .35, 0., 1.));
  float m2 = smoothstep(0., 1., clamp((uScene - 1. - late) / .35, 0., 1.));
  float m3 = smoothstep(0., 1., clamp((uScene - 2. - late) / .35, 0., 1.));
  vec2 p = mix(mix(mix(p0, p1, m1), p2, m2), p3, m3);
  vec4 c = mix(mix(mix(c0, c1, m1), c2, m2), c3, m3);
  float s = mix(mix(mix(size, s1, m1), s2, m2), s3, m3);
  float loose = 4. * (m1 * (1. - m1) + m2 * (1. - m2) + m3 * (1. - m3));
  p += drift(p * 2.2 + b.xy, t * 1.6) * .07 * loose;

  /* The first crowd keeps clear of the words. */
  vec2 zone = uTall > .5 ? vec2(p.x * .4, p.y - .72) * vec2(1., 2.2) : (p - vec2(-halfW * .62, .5)) * vec2(1.25, 1.9);
  c.a *= mix(mix(.12, 1., smoothstep(.35, .95, length(zone))), 1., m1);

  /* The pointer draws the crowd in, then parts whatever it has become. */
  vec2 away = p - uPointer;
  float near = exp(-dot(away, away) * 11.) * uPresence;
  float part = mix(.085, .035, smoothstep(1., 2., uScene));
  p += normalize(away + 1e-4) * near * mix(-.16 * (1. - exp(-dot(away, away) * 60.)), part, m1);

  vColor = c;
  gl_Position = vec4(p.x / uAspect, p.y, 0., 1.);
  gl_PointSize = s * uDpr * clamp(uHeight / 860., .82, 1.35);
}
`

export const FILM_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec4 vColor;
uniform float uNight;
out vec4 o;
void main() {
  float d = length(gl_PointCoord - .5);
  float alpha = smoothstep(.5, .34, d) * vColor.a;
  if (alpha < .004) discard;
  /* Ink sits on paper by day; points of light add up at night. */
  o = vec4(vColor.rgb * alpha, alpha * mix(1., .35, uNight));
}
`
