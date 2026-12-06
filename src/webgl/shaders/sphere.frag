uniform vec3 uColorA;
uniform vec3 uColorSun;
uniform vec3 uColorB;
uniform float uOpacity;
uniform float uRestAlpha;

varying float vBreath;
varying float vInteract;
varying float vEdgeFade;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;

  float a = smoothstep(0.5, 0.15, r);

  // Calm at rest: warm off-white -> dim sun; vermilion appears only on hover or click
  vec3 restCol = mix(uColorA, uColorSun, vBreath * 0.55);
  vec3 col = mix(restCol, uColorB, smoothstep(0.05, 0.85, vInteract));
  float alpha = a * uOpacity * mix(uRestAlpha, 1.0, vInteract) * vEdgeFade;

  gl_FragColor = vec4(col, alpha);
}
