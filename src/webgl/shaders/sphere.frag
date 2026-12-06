uniform vec3 uColorA;
uniform vec3 uColorSun;
uniform vec3 uColorB;
uniform float uOpacity;

varying float vEnergy;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;

  float a = smoothstep(0.5, 0.15, r);
  float t = clamp(vEnergy, 0.0, 1.0);

  // Warm off-white -> sun -> vermilion
  vec3 base = mix(uColorA, uColorSun, smoothstep(0.0, 0.45, t));
  vec3 col = mix(base, uColorB, smoothstep(0.35, 1.0, t));

  gl_FragColor = vec4(col, a * uOpacity);
}
