# ARCHITECTURE.md

## Folder structure

```
saras-site/
├─ index.html                  # single page: all sections, semantic markup
├─ privacy.html  terms.html    # simple legal pages (phase 5)
├─ public/
│  ├─ favicon.svg  apple-touch-icon.png  og.jpg
│  ├─ robots.txt   sitemap.xml
│  └─ images/founders/           # founder portrait WebP files (e.g. sagar-sonewane.webp)
├─ src/
│  ├─ main.ts                    # boot order, global init
│  ├─ data/
│  │  └─ founders.ts             # centralized founder directory profiles & social links
│  ├─ content/
│  │  ├─ site.ts                 # ALL copy + config (mirrors CONTENT.md; imports foundersData)
│  │  └─ hydrate.ts              # hydrates DOM & mounts reusable section components
│  ├─ styles/
│  │  ├─ tokens.css            # colours, type scale, spacing, easing
│  │  ├─ base.css              # reset, typography, focus, selection
│  │  ├─ layout.css            # grid, sections, nav
│  │  ├─ components.css        # buttons, tags, rows, demo frames, form
│  │  └─ sections.css          # section-specific styles
│  ├─ core/
│  │  ├─ motion.ts             # Lenis + ScrollTrigger + single ticker
│  │  ├─ device.ts             # reduced motion, coarse pointer, WebGL support
│  │  ├─ pointer.ts            # smoothed pointer position shared by modules
│  │  └─ theme.ts              # ink/paper theme switching on scroll
│  ├─ webgl/
│  │  ├─ scene.ts              # renderer, camera, resize, visibility pause
│  │  ├─ ParticleSphere.ts     # geometry, uniforms, interaction state
│  │  ├─ fallback.ts           # static CSS/canvas sphere if WebGL unavailable
│  │  └─ shaders/
│  │     ├─ noise.glsl         # 3D simplex / curl noise
│  │     ├─ sphere.vert
│  │     └─ sphere.frag
│  ├─ components/
│  │  ├─ nav.ts  copyEmail.ts  magnetic.ts  preloader.ts
│  │  ├─ form.ts               # validation + submit + success state
│  │  ├─ team/                 # FounderPortrait, FounderSocials, FounderDetails, FounderRow, TeamSection
│  │  └─ demos/
│  │     ├─ typingBrowser.ts  phone.ts  chat.ts
│  │     ├─ checklist.ts  codeReview.ts  certificate.ts
│  ├─ sections/                # hero, audience, services, process, belief, academy, work, team (delegates to components/team/TeamSection), contact, footer
│  └─ utils/
│     └─ math.ts  dom.ts
├─ .env.example  .gitignore
└─ README.md AGENTS.md DESIGN.md SPHERE_SPEC.md TECH_STACK.md
   ARCHITECTURE.md CONTENT.md PROMPTS.md STATUS.md QA_CHECKLIST.md
```

## Boot order (`main.ts`)
1. Import fonts + CSS.
2. `device.ts` detects reduced motion, pointer type, WebGL.
3. Render copy from `content/site.ts` into the DOM (or verify static HTML matches).
4. Start preloader (skipped for reduced motion).
5. Init `motion.ts` (Lenis + ticker).
6. Init WebGL scene + `ParticleSphere` (or `fallback.ts`).
7. Init section modules (each registers its own ScrollTriggers).
8. When fonts + first frame are ready: finish preloader → hero intro timeline.

## Module contract
Every module exports `init(ctx)` and `destroy()`.
`ctx` = `{ lenis, pointer, device, content }`. Modules never reach for globals.

## Data flow
`content/site.ts` → DOM text → sections animate it.
Pointer → `pointer.ts` (smoothed) → `ParticleSphere` uniforms.
Scroll (Lenis) → ScrollTrigger → sphere `uDisperse`, theme switching, reveals.

## Rules
- Layout/semantics live in HTML + CSS; JS only enhances.
- The page must be readable and usable with JS or WebGL failing.
- Demos are plain DOM + CSS + small GSAP timelines (no extra libraries).
- Heavy assets lazy-load; the WebGL chunk may be dynamically imported after first paint.
