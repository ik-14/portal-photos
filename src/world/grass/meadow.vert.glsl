#version 300 es
precision highp float;
layout(location=0) in vec4 blade;  // root in world space, length, natural lean
layout(location=1) in vec4 pigment; // sampled terrain colour, variation
uniform vec4 view;                 // top left and viewport size in world space
uniform vec2 world;
uniform float time;
uniform float motion;
uniform sampler2D field;
out vec3 tint;
out float along;

void main() {
  vec2 root = blade.xy;
  vec2 local = root - view.xy;
  if (local.x < -50. || local.y < -10. || local.x > view.z + 50. || local.y > view.w + 55.) {
    gl_Position = vec4(2., 2., 0., 1.);
    return;
  }
  // A bent, tapered triangle strip. The base never moves.
  along = float(gl_VertexID / 2) / 3.;
  float side = float(gl_VertexID % 2) * 2. - 1.;
  vec2 force = texture(field, root / world).rg;
  float lean = (force.x * 255. - 128.) / 127.;
  float pressure = force.y;
  float seed = pigment.w;
  float phase = dot(root, vec2(.014, .023)) - time * 1.75;
  float swell = sin(phase + .8 * sin(root.y * .034 - time * .93));
  float gust = smoothstep(.10, 1., swell);
  float ripple = sin(dot(root, vec2(.047, -.031)) - time * 3.1 + seed * .85);
  float wind = motion * (.14 * swell + .33 * gust + .09 * ripple);
  float bend = blade.w + wind + lean * 1.24;
  float height = blade.z * (1. - .53 * pressure - .24 * min(abs(bend), 1.));
  float taper = 1. - along * along;
  float halfWidth = (.97 + seed * .92) * taper + .18;
  float dx = blade.z * bend * along * (.23 + .59 * along) + halfWidth * side;
  vec2 p = local + vec2(dx, -height * along);
  vec2 ndc = p / view.zw * 2. - 1.;
  gl_Position = vec4(ndc.x, -ndc.y, 0., 1.);

  vec3 base = pigment.rgb;
  vec3 shade = base * vec3(.60, .76, .68);
  vec3 tip = min(vec3(1.), base * vec3(1.22, 1.14, .96) + vec3(.06,.04,.01));
  tint = mix(shade, tip, .12 + .84 * along);
  tint *= .90 + .15 * seed + .10 * motion * gust;
  tint += vec3(.12,.105,.022) * max(0., bend) * along;
  tint *= 1. - .40 * pressure;
}
