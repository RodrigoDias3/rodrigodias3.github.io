export const vertex = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0., 1.); }`;

/**
 * One waterline. Above it the portrait, exactly as photographed. Below it opaque
 * water with the name inside, bent by the ripples and stirred by the pointer. The name
 * hangs from the surface, so it sinks with it. Coordinates are CSS pixels, y down.
 */
export const fragment = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float ratio, time, level, rest;
uniform vec4 portraitBox, stir;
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

vec4 person(vec2 q) {
  vec2 uv = (q - portraitBox.xy) / portraitBox.zw;
  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) return vec4(0.);
  return texture(portrait, uv);
}
float letters(vec2 q) { return texture(name, (q - vec2(0., level - rest)) / size).a; }

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  float line = waterline(p.x);
  float d = p.y - line;

  vec4 who = person(p);
  vec3 above = who.rgb + deep * (1. - who.a);

  // Below: look through moving water.
  float slope = waterline(p.x + 3.) - waterline(p.x - 3.);
  float calm = smoothstep(0., 60., d);
  vec2 bend = vec2(
    sin(d * .055 - time * 1.7 + sin(p.x * .008 + time * .6) * 1.6) * (2. + calm * 2.6) + slope * 3.,
    sin(p.x * .021 + time * 1.2) * 2. * calm - d * .03
  );
  vec2 from = p - stir.xy;
  vec2 q = p + bend - stir.zw * exp(-dot(from, from) / (size.x * 9.));
  float depth = clamp(d / (size.y - level + 1.), 0., 1.);
  vec3 below = mix(lime, lime * vec3(.90, .95, .80), depth);
  below = mix(below, deep, letters(q));
  // The meniscus: a bright lip, then a thin shadow.
  below = mix(below, foam, (1. - smoothstep(1., 3.5, d)) * .85);

  float wet = smoothstep(-.75, .75, d);
  color = vec4(mix(above, below, wet), 1.);
}`;
