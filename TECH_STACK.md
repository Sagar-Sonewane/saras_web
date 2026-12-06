# TECH_STACK.md

## Overview
Static, fast, hand-controlled marketing site. Vite + TypeScript (vanilla) keeps the animation and WebGL lifecycles explicit and the bundle small. No UI framework is needed.

## Runtime libraries

| Package | Purpose | Notes |
|---------|---------|-------|
| `three` | WebGL scene for the particle sphere | Use `ShaderMaterial` + `Points`. Import only what is needed. |
| `gsap` | Animation, ScrollTrigger, SplitText | Install the latest 3.x. Recent versions include the former "Club" plugins (e.g. SplitText) for free — verify in GSAP docs/licence before use. |
| `lenis` | Smooth scrolling | Current package name is `lenis` (the old `@studio-freight/lenis` is superseded). |
| `@fontsource-variable/geist` | Sans font (headlines/body) | Self-hosted variable font |
| `@fontsource-variable/geist-mono` | Mono font (labels/code) | Self-hosted variable font |
| `@fontsource/instrument-serif` | Accent serif, italic | Import weight 400 normal + italic only |

```bash
npm install three gsap lenis
npm install @fontsource-variable/geist @fontsource-variable/geist-mono @fontsource/instrument-serif
```

## Dev dependencies

| Package | Purpose |
|---------|---------|
| `vite`, `typescript` | Come with the `vanilla-ts` template |
| `@types/three` | Types for Three.js |
| `vite-plugin-glsl` | Import `.vert`/`.frag`/`.glsl` files, supports `#include` |
| `lil-gui` | Live-tune sphere parameters in dev only (strip from production build) |
| `prettier` | Formatting |

```bash
npm install -D @types/three vite-plugin-glsl lil-gui prettier
```

Optional later: `eslint` + `typescript-eslint`, `sharp` (generate OG image), `@playwright/test` (visual/regression smoke tests), `lighthouse` (CLI audits).

> After installing, the agent must record the **actually installed versions** in the "Installed versions" table below.

## Font setup

```ts
// src/main.ts
import '@fontsource-variable/geist';
import '@fontsource-variable/geist-mono';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
```
- Preload the Geist variable woff2 used above the fold (`<link rel="preload" as="font" type="font/woff2" crossorigin>`).
- Define size-adjusted fallbacks (`@font-face` with `size-adjust`, `ascent-override`) to avoid layout shift.
- Fonts are referenced through CSS variables only (see `DESIGN.md`), so replacing them is a one-line change.

## Vite config

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import glsl from 'vite-plugin-glsl';

export default defineConfig({
  plugins: [glsl({ compress: true })],
  build: { target: 'es2020', sourcemap: false },
});
```

## GSAP + Lenis + Three: one loop

```ts
// src/core/motion.ts (sketch)
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function initMotion(onFrame: (time: number, delta: number) => void) {
  const lenis = new Lenis({ lerp: 0.09 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t, dt) => { lenis.raf(t * 1000); onFrame(t, dt); });
  gsap.ticker.lagSmoothing(0);
  return lenis;
}
```
The WebGL render and sphere uniforms update inside `onFrame`. No other rAF loops.

Use `gsap.matchMedia()` for: reduced motion, `(max-width: 860px)` mobile variants, `(hover: hover) and (pointer: fine)` for magnetic buttons and cursor effects.

## Forms
- **Formspree** (or Web3Forms) endpoint via `VITE_FORM_ENDPOINT`. Client-side validation, honeypot field, inline success state. No backend needed for v1.
- Do not store submissions in the repo. Add a privacy note beside the form.

## SEO and meta
- Title, description, canonical, Open Graph + Twitter card, theme-color, `robots.txt`, `sitemap.xml`.
- JSON-LD `Organization` (name, URL, location Nagpur, Maharashtra). **Do not** include registration/LLP claims.
- Local keywords naturally in copy: web development Nagpur, app development Maharashtra, internships Nagpur.

## Hosting and tooling
- Vercel (static). Preview deployments per branch.
- Analytics: optional, privacy-friendly (Plausible or Vercel Analytics). Decision pending — see `STATUS.md`.

## Browser support
Last 2 versions of Chrome, Edge, Safari, Firefox; iOS Safari 16+; Android Chrome. WebGL2 preferred with WebGL1 fallback; static CSS fallback if WebGL fails.

## Installed versions (agent fills in)

| Package | Version |
|---------|---------|
| three | 0.187.0 |
| gsap | 3.15.1 |
| lenis | 1.3.30 |
| @fontsource-variable/geist | 5.3.0 |
| @fontsource-variable/geist-mono | 5.3.0 |
| @fontsource/instrument-serif | 5.3.0 |
| vite | 8.4.1 |
| typescript | 7.0.2 |
| @types/three | 0.187.0 |
| vite-plugin-glsl | 1.6.4 |
| lil-gui | 0.21.0 |
| prettier | 3.10.2 |
