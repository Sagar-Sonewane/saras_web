# SPHERE_SPEC.md — Hero particle sphere

## Goal
A tasteful, high-quality 3D particle sphere that feels alive: it breathes at rest, **distorts around the cursor on hover**, ripples on click, stretches with scroll speed and disperses as the user scrolls out of the hero.

## Geometry
- `THREE.Points` with a `BufferGeometry` of points on a **Fibonacci sphere** (even distribution), radius 1 (scaled by group).
- Attributes: `position` (unit direction), `aSeed` (vec3 random 0–1, per point).
- Counts: desktop 16,000 · tablet 10,000 · mobile (`<= 860px`) 5,000.
- Rest vs interaction: calm at rest (warm off-white to dim sun, lower alpha/size, soft left-edge fade on desktop); vermilion energy appears on hover or click.

## Uniforms

| Uniform | Type | Meaning |
|---------|------|---------|
| `uTime` | float | seconds |
| `uMouse` | vec3 | cursor hit point on the sphere surface, **in object space** |
| `uHover` | float | 0→1 eased; 1 when the pointer is over/near the sphere |
| `uShock` | float | time of last click (shockwave origin) |
| `uDisperse` | float | 0→1 scroll-driven dispersion |
| `uVelocity` | float | smoothed scroll velocity, clamped 0–1 |
| `uSize` | float | base point size |
| `uPixelRatio` | float | capped DPR |
| `uColorA`, `uColorB` | vec3 | base (ink-friendly sun/vermilion mix) → energetic (vermilion) |
| `uOpacity` | float | global fade |

## Interaction behaviour
- **Idle:** slow Y rotation (~0.05 rad/s), noise breathing (±6% radius), pointer parallax tilts the group up to ~10°.
- **Hover (pointer over silhouette or within ~1.3× radius):** raycast pointer against an invisible sphere → `uMouse`. Points within an angular radius of `uMouse` are pushed outward along their normal, with a tangential swirl and brighter/larger size. Lerp `uHover` (≈0.08) so it eases in and springs back.
- **Click / tap:** set `uShock = uTime`; an outward ring travels across the surface and decays in ~1.5 s.
- **Scroll (hero → section 1):** ScrollTrigger scrubs `uDisperse` 0→1; sphere scales to ~0.6, drifts up-right and fades (`uOpacity` → 0) before the paper section is fully in view. Hero owns the sphere; do not mount or render it in Contact or other sections.
- **Scroll velocity:** `uVelocity` adds a slight stretch/scale pulse.
- **Mobile (`<= 860px`):** sphere container stacks above copy (`order: -1`, `clamp(220px, 38svh, 360px)`, tightening to `clamp(175px, 26svh, 250px)` at `<= 600px`; `touch-action: pan-y` so scroll is never blocked), DPR cap 1.5, canvas-local pointer normalization with tap ripple; desktop callouts and cursor hint are hidden (`display: none`); renders only while visible.
- **Hero callouts & cursor hint (desktop `> 860px`):** an absolutely positioned SVG/HTML overlay inside `.hero-sphere-box` (decoupled from canvas aspect/raycasting) renders two real `<a>` callouts:
  - `01 / BUILD` → `#services` (node dot near `72% x / 14% y`, leader line up-right + horizontal `60px`)
  - `02 / GROW` → `#academy` (node dot near `14% x / 82% y`, leader line down-left + horizontal left)
  - Callouts fade in `0.4s` after the sphere intro (`0.1s` stagger), and brighten on pointer proximity (`distance <= 130px` or direct focus/hover).
  - Mono `"Move to interact"` hint beneath the sphere fades out on first pointer/touch interaction on the sphere/hero or automatically after `8s` (hidden `<= 860px` and under reduced motion).
- **Static fallback:** used for `prefers-reduced-motion`, `navigator.deviceMemory <= 4`, `hardwareConcurrency <= 4`, data-saver on, WebGL failure/context lost, or measured FPS `< 30` for `2 s`.

## Shader sketch

`sphere.vert`
```glsl
uniform float uTime, uHover, uShock, uDisperse, uVelocity, uSize, uPixelRatio;
uniform vec3 uMouse;
attribute vec3 aSeed;
varying float vEnergy;

#include ./noise.glsl   // snoise(vec3)

void main() {
  vec3 dir = normalize(position);
  float n  = snoise(dir * 1.4 + uTime * 0.12);
  vec3  p  = dir * (1.0 + n * 0.06);

  // hover: push + swirl around the cursor point
  float d = distance(dir, normalize(uMouse));
  float f = smoothstep(0.55, 0.0, d) * uHover;
  vec3 tang = normalize(cross(dir, vec3(0.0, 1.0, 0.0)) + 1e-4);
  p += dir  * f * (0.35 + n * 0.25);
  p += tang * f * sin(uTime * 2.0 + aSeed.x * 6.2831) * 0.12;

  // click shockwave
  float age  = uTime - uShock;
  float wave = exp(-abs(d - age * 0.9) * 10.0) * exp(-age * 1.6) * step(0.0, age);
  p += dir * wave * 0.35;

  // scroll dispersion + velocity stretch
  p += (aSeed - 0.5) * 2.0 * uDisperse * 2.5 + dir * uDisperse * 1.5;
  p *= 1.0 + uVelocity * 0.05;

  vEnergy = f + wave + abs(n);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * uPixelRatio * (1.0 + vEnergy * 1.6) * (1.0 / -mv.z);
  gl_Position  = projectionMatrix * mv;
}
```

`sphere.frag`
```glsl
uniform vec3 uColorA, uColorB;
uniform float uOpacity;
varying float vEnergy;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  float a = smoothstep(0.5, 0.15, r);
  vec3 col = mix(uColorA, uColorB, clamp(vEnergy, 0.0, 1.0));
  gl_FragColor = vec4(col, a * uOpacity);
}
```
Material: `ShaderMaterial`, `transparent: true`, `depthWrite: false`, `blending: THREE.AdditiveBlending` (on the dark hero). Tune with `lil-gui` in dev only.

## Colour
Base points: warm off-white to sun (`#F4EEE4` → `#FFC53D`), energised points: vermilion (`#FF4B2B`). Never use blue/purple.

## Performance rules
- Cap DPR at 2 (1.5 on mobile). Antialias off (points are soft).
- Pause rendering when the hero is off-screen (`IntersectionObserver`) and when the tab is hidden.
- Update uniforms only; no per-frame JS loops over points.
- `renderer.dispose()`, geometry/material dispose in `destroy()`.
- Handle `webglcontextlost`; fall back to `fallback.ts` (static dotted sphere via canvas/CSS).
- Target 60 fps on a mid-range laptop, >= 30 fps on mid-range Android.

## Acceptance criteria
- [ ] Sphere visibly breathes at rest and rotates slowly.
- [ ] Hovering creates a smooth, localised distortion that follows the cursor and relaxes when it leaves.
- [ ] Click produces a clean ripple.
- [ ] Scrolling out of the hero disperses and fades the sphere without jank.
- [ ] Touch and keyboard users are never blocked; reduced motion respected.
- [ ] No memory growth after 5 minutes of interaction.
