# PROMPTS.md — Copy-paste prompts for Antigravity

Always start a session with:
> Read README.md, AGENTS.md, DESIGN.md, SPHERE_SPEC.md, TECH_STACK.md, ARCHITECTURE.md, CONTENT.md and STATUS.md. Follow AGENTS.md strictly. When finished, update STATUS.md.

## Phase 1 — Foundation
> Set up the project exactly as described in README.md "Quick start" and TECH_STACK.md. Create the folder structure from ARCHITECTURE.md. Implement `tokens.css`, `base.css`, font imports with fallbacks, semantic `index.html` containing every section with copy loaded from `src/content/site.ts`, and `core/motion.ts` (Lenis + ScrollTrigger on a single gsap ticker). No animations yet beyond smooth scroll. Record installed versions in TECH_STACK.md.

## Phase 2 — Hero and sphere
> Build the hero per DESIGN.md section 6 and SPHERE_SPEC.md. Implement `webgl/scene.ts`, `ParticleSphere.ts`, `sphere.vert`, `sphere.frag`, `noise.glsl`, pointer smoothing, hover distortion, click shockwave, scroll dispersion, touch support, reduced-motion handling, visibility pause and the static fallback. Add the preloader and hero intro timeline. Add a dev-only lil-gui panel to tune sphere parameters. Stop after the hero so the owner can review.

## Phase 3 — Sections
> Build sections 1–6 per DESIGN.md and CONTENT.md. Services as hover rows with three live demos (typing browser, phone, chat). Process with a scroll-drawn line and a ticking checklist demo labelled "Sample project · demo data". Academy with mentor code-review demo, domain tags and tilting certificate card. Work as labelled concept rows. Team placeholders. Contact with validated form (`VITE_FORM_ENDPOINT`), copy-email button and success state. Add ink/paper theme transitions and the nav theme switch.

## Phase 4 — Polish and QA
> Run through QA_CHECKLIST.md. Fix responsive issues at 360/768/1280/1920, keyboard navigation, focus states, reduced motion, contrast, layout shift and Lighthouse mobile performance. Add meta tags, OG image, JSON-LD, robots.txt and sitemap.xml. Create privacy.html and terms.html using plain, honest placeholder legal text clearly marked for lawyer review.

## Phase 5 — Content swap and launch
> Replace placeholders with the real details I provide (founders, contacts, logo). Connect the form endpoint, test submission, then prepare the Vercel deployment and verify the production build.

## Useful follow-ups
- "Tune the sphere hover so the distortion feels softer and slower to relax."
- "Reduce motion intensity by 20% across the page without changing the sphere."
- "Audit the site against the anti-patterns list in DESIGN.md and fix any violations."
