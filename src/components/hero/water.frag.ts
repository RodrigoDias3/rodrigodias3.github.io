export const vertex = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0., 1.); }`;

/**
 * Draws the scene twice through one waterline: as it is above, and bent, flattened
 * to two tones and lit from the surface below. Coordinates are CSS pixels, y down.
 */
export const fragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float ratio, time, level, lift;
uniform vec4 portraitBox;
uniform sampler2D name, portrait, surface;
uniform vec3 deep, foam, lime;
out vec4 color;

float ripple(float x) {
  int n = textureSize(surface, 0).x;
  float f = clamp(x / size.x, 0., 1.) * float(n - 1);
  int i = int(f);
  float a = texelFetch(surface, ivec2(i, 0), 0).r;
  float b = texelFetch(surface, ivec2(min(i + 1, n - 1), 0), 0).r;
  return mix(a, b, fract(f));
}
float swell(float x) {
  return 5. * (sin(x * .0061 + time * .9) * .6 + sin(x * .0137 - time * 1.3) * .4);
}
float waterline(float x) { return level + ripple(x) + swell(x); }

vec2 person(vec2 q) {
  vec2 uv = (q - portraitBox.xy) / portraitBox.zw;
  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return vec2(0.);
  vec2 t = texture(portrait, uv).ra;
  // The photograph stops at the arms, so it fades before its lower edge.
  return vec2(t.x, t.y * (1. - smoothstep(.82, .99, uv.y)));
}
float letters(vec2 q) { return texture(name, q / size).a; }

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  float line = waterline(p.x);
  float d = p.y - line;

  // Above: a grey portrait, darker towards the water so the name stays readable.
  vec2 who = person(p);
  float shade = mix(1., .34, smoothstep(-size.y * .26, -8., p.y - level) * lift);
  vec3 above = mix(deep, mix(deep * .55, foam, who.x * shade), who.y);
  above = mix(above, foam, letters(p));

  // Below: look through moving water.
  float slope = waterline(p.x + 3.) - waterline(p.x - 3.);
  float calm = smoothstep(0., 60., d);
  vec2 bend = vec2(
    sin(d * .055 - time * 1.7 + sin(p.x * .008 + time * .6) * 1.6) * (3. + calm * 5.) + slope * 5.,
    sin(p.x * .021 + time * 1.2) * 2.5 * calm - d * .06
  );
  vec2 q = p + bend;
  vec2 under = person(q);
  float depth = clamp(d / (size.y - level + 1.), 0., 1.);
  vec3 water = mix(lime, lime * vec3(.90, .95, .80), depth);
  float figure = under.y * (1. - under.x) * .34 * (1. - smoothstep(.15, .95, depth));
  vec3 below = mix(water, deep, figure);
  below = mix(below, deep, letters(q));
  // The meniscus: a bright lip, then a thin shadow.
  below = mix(below, foam, (1. - smoothstep(1., 3.5, d)) * .85);

  float wet = smoothstep(-.75, .75, d);
  color = vec4(mix(above, below, wet), 1.);
}`;
