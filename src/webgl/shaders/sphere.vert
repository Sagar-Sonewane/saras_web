uniform float uTime;
uniform float uHover;
uniform float uShock;
uniform float uDisperse;
uniform float uVelocity;
uniform float uSize;
uniform float uPixelRatio;
uniform float uReducedMotion;
uniform float uBreathAmp;
uniform float uBreathSpeed;
uniform float uHoverStrength;
uniform float uHoverRadius;
uniform float uSwirlStrength;
uniform float uLeftFade;
uniform vec3 uMouse;

attribute vec3 aSeed;

varying float vBreath;
varying float vInteract;
varying float vEdgeFade;

#include ./noise.glsl

void main() {
  vec3 dir = normalize(position);
  float motionScale = 1.0 - uReducedMotion;

  float n = snoise(dir * 1.4 + uTime * uBreathSpeed) * motionScale;
  vec3 p = dir * (1.0 + n * uBreathAmp);

  // Hover push + tangential swirl around cursor hit point (object space)
  vec3 mouseDir = length(uMouse) > 0.0001 ? normalize(uMouse) : vec3(0.0, 0.0, 1.0);
  float d = distance(dir, mouseDir);
  float f = smoothstep(uHoverRadius, 0.0, d) * uHover * motionScale;
  vec3 tang = normalize(cross(dir, vec3(0.0, 1.0, 0.0)) + vec3(1e-4));

  p += dir * f * (uHoverStrength + n * 0.25);
  p += tang * f * sin(uTime * 2.0 + aSeed.x * 6.2831) * uSwirlStrength;

  // Click / tap shockwave ring
  float age = uTime - uShock;
  float hasShock = step(0.0, uShock) * step(0.0, age);
  float wave = exp(-abs(d - age * 0.9) * 10.0) * exp(-age * 1.6) * hasShock * motionScale;
  p += dir * wave * 0.35;

  // Scroll dispersion + scroll velocity pulse
  p += (aSeed - 0.5) * 2.0 * uDisperse * 2.5 + dir * uDisperse * 1.5;
  p *= 1.0 + uVelocity * 0.05 * motionScale;

  // Separate calm resting breath from hover/click energy
  vBreath = clamp(abs(n), 0.0, 1.0);
  vInteract = clamp(f + wave, 0.0, 1.0);

  // Soft left-edge fade on desktop so particles never fight the headline
  vEdgeFade = mix(1.0, smoothstep(-1.05, -0.2, p.x), uLeftFade);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * uPixelRatio * (1.0 + vInteract * 1.45) * (1.0 / max(0.1, -mv.z));
  gl_Position = projectionMatrix * mv;
}
