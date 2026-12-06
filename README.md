# SARAS Technologies

> Engineering Ideas. Empowering Businesses.

Company website for **SARAS Technologies** — a web, mobile, and AI software studio with a mentorship-led internship academy (**SARAS Academy**), based in Nagpur, Maharashtra, India.

Built with vanilla TypeScript, Vite, Three.js, GSAP, and Lenis.

---

## Highlights

- **Interactive WebGL Particle Sphere** ([`src/webgl/ParticleSphere.ts`](src/webgl/ParticleSphere.ts)): Fibonacci sphere rendered in the hero with `THREE.Points` and custom GLSL shaders ([`sphere.vert`](src/webgl/shaders/sphere.vert), [`sphere.frag`](src/webgl/shaders/sphere.frag), [`noise.glsl`](src/webgl/shaders/noise.glsl)) — calm off-white/sun glow with a soft left-edge fade at rest, vermilion hover distortion and tangential swirl on interaction, click/tap shockwaves, and scroll dispersion.
- **Resilient Fallbacks & Reduced Motion**: Static 2D canvas dotted sphere fallback ([`src/webgl/fallback.ts`](src/webgl/fallback.ts)) when `prefers-reduced-motion`, low hardware hints (`deviceMemory <= 4`, `hardwareConcurrency <= 4`, `saveData`), low FPS (`< 30`), or WebGL unavailability/context loss occur; readable static HTML fallback when JavaScript is disabled.
- **Single Animation Loop & Section Themes** ([`src/core/motion.ts`](src/core/motion.ts), [`src/core/theme.ts`](src/core/theme.ts)): One `gsap.ticker` loop drives Lenis smooth scrolling, `ScrollTrigger`, pointer damping, and WebGL rendering; `[data-theme="ink|paper"]` belongs to each `<section>` while the opaque fixed nav syncs its theme to the active section underneath.
- **Editorial Sections (0–6)**:
  - **0 · Hero**: SVG stroke preloader, 3-line headline framing with `SplitText` mask reveals, cursor hint, stacked mobile layout (`<= 860px`), and a width-measured seamless infinite capabilities marquee ([`src/components/marquee.ts`](src/components/marquee.ts)) running at `~60 px/s` with off-screen and tab-visibility pause.
  - **1 · Services**: Hover/keyboard-focusable rows (`Web`, `Mobile`, `AI & automation`) driving a sticky desktop preview panel (`typingBrowser`, `phone`, `chat`) and inline mobile accordions without shifting neighbouring rows.
  - **2 · Process**: Scroll-scrubbed `Listen · Plan · Build · Test · Ship` progress line paired with a ticking release checklist (`Sample project · demo data`).
  - **3 · SARAS Academy**: Mentor code-review diff (`Sample`), 11 domain tags, 10-step programme flow, pointer-tilting completion certificate card with QR preview and non-accreditation notice, and stacked CTA.
  - **4 · Work & 5 · Team**: Labelled `Concept` rows and `Placeholder` founder profiles (no invented proof).
  - **6 · Contact**: Validated enquiry form (`VITE_FORM_ENDPOINT`), accessible custom listbox dropdown ([`src/components/dropdown.ts`](src/components/dropdown.ts)) with full keyboard navigation/type-ahead/auto-flip on desktop and dark native `<select>` fallback on `pointer: coarse`, honeypot field, and dev email hidden until configured.

---

## Tech Stack

| Package | Version | Role |
|---|---|---|
| [`vite`](https://vite.dev/) | `8.4.1` | Bundler and dev server |
| [`typescript`](https://www.typescriptlang.org/) | `7.0.2` | Strict type checking (`strict: true`) |
| [`three`](https://threejs.org/) | `0.187.0` | Async WebGL scene (`ShaderMaterial` + `Points`) |
| [`gsap`](https://gsap.com/) | `3.15.1` | Animations, `ScrollTrigger`, and `SplitText` |
| [`lenis`](https://lenis.darkroom.engineering/) | `1.3.30` | Smooth scrolling (`autoRaf: false`) |
| [`vite-plugin-glsl`](https://github.com/UstymUkhman/vite-plugin-glsl) | `1.6.4` | `.glsl` / `.vert` / `.frag` imports with `#include` |
| [`@fontsource-variable/geist`](https://fontsource.org/) | `5.3.0` | Self-hosted sans display & body font |
| [`@fontsource-variable/geist-mono`](https://fontsource.org/) | `5.3.0` | Self-hosted monospace font |
| [`@fontsource/instrument-serif`](https://fontsource.org/) | `5.3.0` | Self-hosted italic accent serif |
| [`lil-gui`](https://lil-gui.georgealways.com/) | `0.21.0` | Dev-only sphere parameter tuning (stripped in prod) |
| [`prettier`](https://prettier.io/) | `3.10.2` | Code formatting |

---

## Project Structure

```text
saras-site/
├─ index.html                  # Semantic single-page markup + SEO meta & JSON-LD
├─ privacy.html                # Draft placeholder privacy policy (for lawyer review)
├─ terms.html                  # Draft placeholder terms of use (for lawyer review)
├─ public/
│  ├─ favicon.svg              # SVG mark
│  ├─ apple-touch-icon.png     # 180×180 touch icon
│  ├─ og.jpg                   # 1200×630 Open Graph image
│  ├─ robots.txt
│  └─ sitemap.xml
└─ src/
   ├─ main.ts                  # Boot sequence, dynamic WebGL import, cleanup
   ├─ legal.ts                 # Shared styles & fonts entry for legal pages
   ├─ content/
   │  ├─ site.ts               # Single source of truth for all site copy & config
   │  └─ hydrate.ts            # Hydrates DOM from site.ts
   ├─ styles/
   │  ├─ tokens.css            # Palette, fluid type scale, 8-pt spacing, easings
   │  ├─ base.css              # Reset, fallback @font-face rules, focus, a11y helpers
   │  ├─ layout.css            # 12-column grid, fixed nav, mobile drawer, footer
   │  ├─ components.css        # Buttons, tags, demo frames, form, preloader
   │  └─ sections.css          # Hero & section-specific styles
   ├─ core/
   │  ├─ device.ts             # Reduced motion, pointer, WebGL & hardware fallback flags
   │  ├─ motion.ts             # Lenis + ScrollTrigger on a single gsap.ticker loop
   │  ├─ pointer.ts            # Passive smoothed pointer & tap tracking
   │  └─ theme.ts              # Section-owned ink/paper theme sync for opaque nav
   ├─ webgl/
   │  ├─ scene.ts              # Renderer, resize, visibility pause, FPS monitor, context loss
   │  ├─ ParticleSphere.ts     # Fibonacci sphere, uniforms, raycast hover, dev GUI
   │  ├─ fallback.ts           # Static 2D canvas dotted sphere fallback
   │  └─ shaders/              # noise.glsl, sphere.vert, sphere.frag
   ├─ components/
   │  ├─ copyEmail.ts  dropdown.ts  form.ts  magnetic.ts  marquee.ts  nav.ts  preloader.ts  splitReveal.ts
   │  └─ demos/                # typingBrowser, phone, chat, checklist, codeReview, certificate
   ├─ sections/                # hero, services, process, academy, work, team, contact
   └─ utils/                   # math.ts, dom.ts
```

---

## Getting Started

### Prerequisites

- Node.js 20+ and npm

### Setup

```bash
git clone https://github.com/Sagar-Sonewane/saras_web.git
cd saras_web
npm install
cp .env.example .env
```

Configure `.env` (never commit `.env`):

```env
VITE_FORM_ENDPOINT=https://formspree.io/f/your-form-id
VITE_CONTACT_EMAIL=hello@example.com
VITE_SITE_URL=https://example.com
```

### Scripts

```bash
# Start dev server (includes collapsed "Sphere Tuning (Dev)" lil-gui panel)
npm run dev

# Type-check and build for production (dist/)
npm run build

# Preview production build locally
npm run preview

# Check formatting
npx prettier --check "src/**/*.{ts,css}" index.html privacy.html terms.html vite.config.ts
```

---

## Documentation

Project specifications and checklists live alongside the codebase:

- [`AGENTS.md`](./AGENTS.md) — Engineering constraints and definition of done
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Module layout and lifecycle contract
- [`DESIGN.md`](./DESIGN.md) — Colour tokens, typography, grid, and motion rules
- [`SPHERE_SPEC.md`](./SPHERE_SPEC.md) — Particle sphere shaders, uniforms, and performance budgets
- [`TECH_STACK.md`](./TECH_STACK.md) — Library choices and installed versions
- [`CONTENT.md`](./CONTENT.md) — Approved copy deck and placeholder rules
- [`QA_CHECKLIST.md`](./QA_CHECKLIST.md) — Performance, accessibility, SEO, and pre-launch checks
- [`OPTIMIZATION_PASS.md`](./OPTIMIZATION_PASS.md) — Review findings, layout/contrast/mobile fixes, and acceptance checklist
- [`STATUS.md`](./STATUS.md) — Living progress tracker and open questions

---

## Current Status & Pre-Launch Notes

Phases **1–4** (foundation, hero + particle sphere, sections 1–6, SEO/legal pages, and responsive/accessibility polish) are built. Before public launch (**Phase 5**):

- Replace placeholder founder profiles, email (`hello@example.com`), social/domain links, and `SARAS` logo mark in [`src/content/site.ts`](src/content/site.ts) and `.env`.
- Connect a live `VITE_FORM_ENDPOINT` (Formspree or Web3Forms) and test form submission.
- Have a lawyer review and finalise [`privacy.html`](privacy.html) and [`terms.html`](terms.html).
- Run a live Chrome DevTools + Lighthouse mobile audit (`>= 90` Performance, `>= 95` Accessibility / Best Practices / SEO).
- **Ownership / registration note:** Entity/LLP registration status is pending; do not add "registered" or "LLP registered" claims until registration is complete.
