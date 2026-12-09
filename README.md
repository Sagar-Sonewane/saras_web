# SARAS Technologies

> Engineering Ideas. Empowering Businesses.

Company website for **SARAS Technologies** — an independent web, mobile, and AI technology studio with a mentorship-led internship academy (**SARAS Academy**), based in Nagpur, Maharashtra, India.

Built with vanilla TypeScript, Vite, Three.js, GSAP (`ScrollTrigger`, `SplitText`, `Flip`), and Lenis.

---

## Highlights

- **Interactive WebGL Particle Sphere** ([`src/webgl/ParticleSphere.ts`](src/webgl/ParticleSphere.ts)): Fibonacci sphere rendered in the hero (`min(104%, 62svh, 46vw)` desktop box, `+15%` visual scale) with `THREE.Points` and custom GLSL shaders ([`sphere.vert`](src/webgl/shaders/sphere.vert), [`sphere.frag`](src/webgl/shaders/sphere.frag), [`noise.glsl`](src/webgl/shaders/noise.glsl)) — calm off-white/sun glow with a soft left-edge fade at rest, vermilion hover distortion and tangential swirl on interaction, click/tap shockwaves, scroll dispersion, and pointer-reactive `01 / BUILD` and `02 / GROW` overlay callouts.
- **Resilient Fallbacks & Reduced Motion**: Static 2D canvas dotted sphere fallback ([`src/webgl/fallback.ts`](src/webgl/fallback.ts)) when `prefers-reduced-motion`, low hardware hints (`deviceMemory <= 4`, `hardwareConcurrency <= 4`, `saveData`), low FPS (`< 30`), or WebGL unavailability/context loss occur; readable static HTML fallback when JavaScript is disabled.
- **Single Animation Loop & Live Section Themes** ([`src/core/motion.ts`](src/core/motion.ts), [`src/core/theme.ts`](src/core/theme.ts)): One `gsap.ticker` loop drives Lenis smooth scrolling, `ScrollTrigger`, pointer damping, and WebGL rendering; `[data-theme="ink|paper"]` belongs to each section while the opaque fixed nav syncs its theme cleanly from live section bounds, tracks active links with a vermilion dot, and updates a `scaleX` top scroll progress bar.
- **Restrained Text Motion System** ([`src/components/textMotion.ts`](src/components/textMotion.ts), [`src/components/motionConfig.ts`](src/components/motionConfig.ts)): Global `MOTION_INTENSITY` control, play-once `ScrollTrigger` (`top 85%`, `once: true`) with per-element played tracking and immediate final state when above the viewport (`reload` / nav skip), italic-safe `SplitText` word masks, scramble decode, timed word reveal, odometer, typewriter, squiggle underline, and repeatable click-triggered `rollSwap`.
- **Editorial Pitch Flow**:
  - **0 · Hero**: SVG stroke preloader, 3-line headline framing, primary & secondary CTAs (`Let’s build together →`, `See what we’re building ↗`), cursor hint, stacked mobile layout (`<= 860px`), and 3-column bottom info bar driven by `site.availability`.
  - **Start here · Audience split**: Label `START HERE`, mask headline (`Two ways *in*.`), and two equal side-by-side panels (`>= 900px`, stacked `< 900px`) separated by a `1px` vertical hairline (`FOR BUSINESSES` → `#contact?intent=project`, `FOR LEARNERS` → `#contact?intent=academy`), with vermilion ticks, pills, subtle `--paper-2` hover tint, and a centred `"Not sure yet? Say hi →"` link (`#contact?intent=other`).
  - **01 / What we build**: Interactive service rows (`Web`, `Mobile & desktop apps`, `AI & automation`) with inner `<button>` focus triggers (`outline-offset: -2px`) driving a fixed-height (`675px`) sticky founder-project showcase ([`src/data/projects.ts`](src/data/projects.ts), [`src/components/founderProjects.ts`](src/components/founderProjects.ts): *Verbal ability practice portal*, *StudySync*, *LocalShare* with verified `1,000+ downloads on the Microsoft Store` badge, *Transcribe Studio*) with `16:10` WebP screenshots (plus neutral initials fallback), tabs, verified links, and inline mobile accordions (`<= 1024px`).
  - **02 / How we work**: Accessible 5-step Process Explorer ([`src/components/processExplorer.ts`](src/components/processExplorer.ts)) pairing a `role="tablist"` (`01 Listen`–`05 Ship`, arrow-key & fine-pointer hover support) and `scaleX` `500ms` progress rail with a fixed-height (`540px`) `role="tabpanel"` detailing `YOU RECEIVE`, `WE DO`, `YOU DO`, and pure HTML/CSS `"Illustration · sample data"` views (mobile accordion `<= 900px`).
  - **03 / Our belief**: Ink-theme manifesto statement with one-shot timed word reveal and mono vermilion `"Built with purpose."` sign-off.
  - **04 / SARAS Academy**: Timed intro reveal, mentor code-review typewriter diff (`Sample`), 11 domain tags (with odometer on `"11"`), 10-step programme flow, tilting completion certificate card, `"What you get"` list, honest-terms statement, optional `nextIntake`, and `"Apply to the Academy →"` CTA.
  - **05 / In the lab**: Placeholder client case-study slots (`Client project 01–03 · placeholder`, `Coming soon`) with `"See founder projects ↑"` anchor to `#services`.
  - **06 / The team**: Modular 12-column editorial founder directory ([`src/data/founders.ts`](src/data/founders.ts), [`src/components/team/`](src/components/team/TeamSection.ts), [`src/sections/team.ts`](src/sections/team.ts)) with continuous GSAP `Flip` shared-element photo (`64px` `grayscale(1)` circle → `300×375px` `4:5` `filter: none` color portrait at `14px` radius, `scale: false`, per-founder `imagePosition`, automatic initials fallback) and name transitions, `120ms` hover intent + click-pin toggle, optional right-column italic serif pull-quote (widening smoothly to columns `5–12` when omitted), `180ms`-delayed `10px` upward bio/quote/tag/icon (`44px`) reveal (`50ms` stagger), keyboard (`Enter`/`Space`) support, responsive tablet/mobile stacking, live founder profiles (`Sagar Sonewane` and `Ayush Sonewane` with verified links), and one labelled `Placeholder` slot (`founder-3`) until confirmed.
  - **07 / Get in touch**: URL hash intent routing (`#contact?intent=project|academy|other`) syncing sub-line copy and accessible custom listbox dropdown ([`src/components/dropdown.ts`](src/components/dropdown.ts)) with dark native `<select>` fallback on `pointer: coarse`, `"What happens next"` steps, honeypot field, and hidden placeholder email.
  - **Footer**: Ink sheet (`32px` top radius), `"Built with purpose."` label, muted `1.1rem` descriptor, top-right `↗` CTA (`/#contact?intent=project`), `EXPLORE` / `CONNECT` / `INFORMATION` columns with root-relative links (shared across legal pages) and disabled social placeholders (`scripts/check-placeholders.mjs`), container-query-fitted `SARAS` + `--vermilion` dot wordmark, and `BACK TO TOP ↑`.

---

## Tech Stack

| Package | Version | Role |
|---|---|---|
| [`vite`](https://vite.dev/) | `8.4.0` (bundled `v8.4.1`) | Bundler and dev server |
| [`typescript`](https://www.typescriptlang.org/) | `~7.0.2` | Strict type checking (`strict: true`) |
| [`three`](https://threejs.org/) | `^0.187.0` | Async WebGL scene (`ShaderMaterial` + `Points`) |
| [`gsap`](https://gsap.com/) | `^3.15.1` | Animations, `ScrollTrigger`, `SplitText`, and `Flip` |
| [`lenis`](https://lenis.darkroom.engineering/) | `^1.3.30` | Smooth scrolling (`autoRaf: false`) |
| [`vite-plugin-glsl`](https://github.com/UstymUkhman/vite-plugin-glsl) | `^1.6.4` | `.glsl` / `.vert` / `.frag` imports with `#include` |
| [`@fontsource-variable/geist`](https://fontsource.org/) | `^5.3.0` | Self-hosted sans display & body font |
| [`@fontsource-variable/geist-mono`](https://fontsource.org/) | `^5.3.0` | Self-hosted monospace font |
| [`@fontsource/instrument-serif`](https://fontsource.org/) | `^5.3.0` | Self-hosted italic accent serif |
| [`lil-gui`](https://lil-gui.georgealways.com/) | `^0.21.0` | Dev-only sphere parameter tuning (stripped in prod) |
| [`prettier`](https://prettier.io/) | `^3.10.2` | Code formatting |

---

## Project Structure

```text
saras-site/
├─ index.html                  # Semantic single-page markup + SEO meta & JSON-LD
├─ privacy.html                # Draft placeholder privacy policy (for lawyer review)
├─ terms.html                  # Draft placeholder terms of use (for lawyer review)
├─ docs/
│  ├─ TEXT_MOTION.md           # Declarative data-fx text animation rules
│  └─ PLACEHOLDERS.md          # Auto-generated pre-launch placeholder tracker
├─ scripts/
│  └─ check-placeholders.mjs   # prebuild check generating docs/PLACEHOLDERS.md
├─ public/
│  ├─ favicon.svg              # SVG mark
│  ├─ apple-touch-icon.png     # 180×180 touch icon
│  ├─ og.jpg                   # 1200×630 Open Graph image
│  ├─ robots.txt
│  ├─ sitemap.xml
│  └─ images/
│     ├─ founders/             # Founder portrait WebP assets (4:5, 800×1000)
│     └─ projects/             # Founder project screenshots (16:10, 1200×750 WebP)
└─ src/
   ├─ main.ts                  # Boot sequence, dynamic WebGL import, cleanup
   ├─ legal.ts                 # Shared styles, fonts & non-animated footer handlers for legal pages
   ├─ data/
   │  ├─ founders.ts           # Founder directory schema & profiles (Sagar Sonewane + placeholders)
   │  └─ projects.ts           # Verified founder project showcase entries for Services
   ├─ content/
   │  ├─ site.ts               # Single source of truth for all site copy & config
   │  └─ hydrate.ts            # Hydrates DOM from site.ts
   ├─ styles/
   │  ├─ tokens.css            # Palette, fluid type scale, 8-pt spacing, easings
   │  ├─ base.css              # Reset, fallback @font-face rules, focus, a11y helpers
   │  ├─ layout.css            # 12-column grid, fixed nav, mobile drawer, footer
   │  ├─ components.css        # Buttons, tags, demo frames, form, dropdown, preloader
   │  └─ sections.css          # Hero & section-specific styles
   ├─ core/
   │  ├─ device.ts             # Reduced motion, pointer, WebGL & hardware fallback flags
   │  ├─ motion.ts             # Lenis + ScrollTrigger on a single gsap.ticker loop
   │  ├─ pointer.ts            # Passive smoothed pointer & tap tracking
   │  └─ theme.ts              # Live section-bounds ink/paper theme sync for fixed nav
   ├─ webgl/
   │  ├─ scene.ts              # Renderer, resize, visibility pause, FPS monitor, context loss
   │  ├─ ParticleSphere.ts     # Fibonacci sphere, uniforms, raycast hover, dev GUI
   │  ├─ fallback.ts           # Static 2D canvas dotted sphere fallback
   │  └─ shaders/              # noise.glsl, sphere.vert, sphere.frag
   ├─ components/
   │  ├─ motionConfig.ts       # Centralized MOTION_INTENSITY & effect timing constants
   │  ├─ textMotion.ts         # Declarative data-fx text animation engine
   │  ├─ founderProjects.ts    # Fixed-height founder project showcase & tabs panel
   │  ├─ processExplorer.ts    # 5-step Process Explorer panel & HTML/CSS illustrations
   │  ├─ team/                 # Modular FounderPortrait, FounderSocials, FounderDetails, FounderRow, TeamSection (GSAP Flip)
   │  ├─ copyEmail.ts  dropdown.ts  form.ts  magnetic.ts  nav.ts  preloader.ts
   │  └─ demos/                # codeReview, certificate
   ├─ sections/                # hero, audience, services, process, belief, academy, work, team, contact, footer
   └─ utils/                   # math.ts, dom.ts
```

### Adding or Updating Founders

1. Add an EXIF-stripped 4:5 portrait WebP (`800×1000`, `< 120 KB`) under `public/images/founders/<id>.webp` and set `image: '/images/founders/<id>.webp'`. Optionally set `imagePosition` (CSS `object-position`, e.g. `'50% 20%'`) to keep the face centred consistently across collapsed circles and expanded portraits. Leave `image: ''` until a real photograph exists so the neutral initials disc (`initials`) renders automatically.
2. Add or update an entry in [`src/data/founders.ts`](src/data/founders.ts) implementing `FounderProfile`:
   - Set `id`, `displayOrder` (sorted ascending; drives the `FOUNDER / 0N` caption automatically), `featured`, `name`, `role`, `department`, `location`, `initials`.
   - Set `shortBio` (one concise line shown in the collapsed row), `headline` (short italic serif line), `bio` (concise editorial paragraph array).
   - `founderStatement` is optional: when set, it renders as a pull-quote in columns `10–12` (below the bio on tablet/mobile); when omitted or `undefined`, no empty right column renders and the text column spans columns `5–12` (`max-width: 58ch`).
   - Provide up to 4 curated strings in `displayExpertise` for the expanded view (if omitted, the first 4 items of `expertise` render automatically) while keeping full `expertise`, `technologies`, and `professionalHighlights` arrays in `src/data/founders.ts`.
   - Provide verified `socialLinks` (`linkedin`, `github`, `website` or `portfolio`, `email`). Icons render only for populated keys; external links automatically receive `target="_blank" rel="noopener noreferrer"` and accessible `aria-label`s. Omit unconfirmed entries rather than linking placeholders.
   - Until confirmed, keep `badge: 'Placeholder'` on placeholder rows.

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

# Print placeholder URL/email warnings, type-check, and build for production (dist/)
npm run build

# Preview production build locally
npm run preview

# Check formatting & types
npx prettier --check src scripts index.html privacy.html terms.html
npx tsc --noEmit
```

---

## Documentation

Project specifications and checklists live alongside the codebase:

- [`AGENTS.md`](./AGENTS.md) — Engineering constraints and definition of done
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — Module layout and lifecycle contract
- [`BRAND_PITCH_PLAN.md`](./BRAND_PITCH_PLAN.md) — Brand positioning, section specs, and launch acceptance list
- [`DESIGN.md`](./DESIGN.md) — Colour tokens, typography, grid, and motion rules
- [`docs/TEXT_MOTION.md`](./docs/TEXT_MOTION.md) — Declarative `data-fx` text animation specs & rules
- [`docs/PLACEHOLDERS.md`](./docs/PLACEHOLDERS.md) — Auto-generated pre-launch placeholder tracker (`npm run build`)
- [`SPHERE_SPEC.md`](./SPHERE_SPEC.md) — Particle sphere shaders, callouts, uniforms, and performance budgets
- [`TECH_STACK.md`](./TECH_STACK.md) — Library choices and installed versions
- [`CONTENT.md`](./CONTENT.md) — Approved copy deck and placeholder rules
- [`QA_CHECKLIST.md`](./QA_CHECKLIST.md) — Performance, accessibility, SEO, and pre-launch checks
- [`OPTIMIZATION_PASS.md`](./OPTIMIZATION_PASS.md) — Review findings, layout/contrast/mobile fixes, and acceptance checklist
- [`STATUS.md`](./STATUS.md) — Living progress tracker and open questions

---

## Current Status & Pre-Launch Notes

Phases **1–4** (foundation, hero + particle sphere, all pitch-flow sections, text motion system, Team Flip accordion, Footer, SEO/legal pages, and responsive/accessibility QA) are built. Before public launch (**Phase 5**):

- Review and resolve all tracked launch placeholders listed in [`docs/PLACEHOLDERS.md`](./docs/PLACEHOLDERS.md) (co-founder slots 2–3 in [`src/data/founders.ts`](src/data/founders.ts), `1200×750` project screenshots under `public/images/projects/`, client case studies in [`src/content/site.ts`](src/content/site.ts), email, social URLs, form endpoint, and `SARAS` logo mark).
- Update production domain URLs in [`public/robots.txt`](public/robots.txt) and [`public/sitemap.xml`](public/sitemap.xml).
- Connect a live `VITE_FORM_ENDPOINT` (Formspree or Web3Forms) and test form submission.
- Have a lawyer review and finalise [`privacy.html`](privacy.html) and [`terms.html`](terms.html).
- Run a live Chrome DevTools + Lighthouse mobile audit (`>= 90` Performance, `>= 95` Accessibility / Best Practices / SEO).
- **Ownership / registration note:** Entity/LLP registration status is pending; do not add "registered" or "LLP registered" claims until registration is complete.
