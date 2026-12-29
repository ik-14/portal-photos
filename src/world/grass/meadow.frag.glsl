#version 300 es
precision mediump float;
in vec3 tint;
in float along;
out vec4 color;
void main() {
  // Discrete highlight bands keep the field in the map's pixel palette.
  vec3 c = floor(tint * 24. + .5) / 24.;
  float alpha = mix(.46, .94, smoothstep(0., .72, along));
  color = vec4(c * alpha, alpha);
}
