# STATUS.md — Living tracker

**Last updated:** 2026-12-07 · **Phase:** 4 — All Brand-pitch sections (Prompts 1–4) complete (live Lighthouse pending)

## Phases

### Phase 0 — Planning ✅
- [x] Business plan reviewed
- [x] Direction chosen (hero-centric, particle sphere, editorial layout)
- [x] Reference studied (deckerj.com — structure and approach only)
- [x] Project kit written

### Phase 1 — Foundation ✅
- [x] Scaffold Vite + TypeScript; install dependencies (see `TECH_STACK.md`)
- [x] Record installed versions in `TECH_STACK.md`
- [x] `tokens.css`, `base.css`, fonts (Fontsource) + fallbacks
- [x] Semantic `index.html` with all sections and real copy from `site.ts`
- [x] Lenis + ScrollTrigger + single ticker

### Phase 2 — Hero + sphere (review gate with owner) ✅
- [x] Scene, renderer, resize, pause/visibility handling
- [x] `ParticleSphere` geometry + shaders
- [x] Hover distortion, click shockwave, scroll dispersion
- [x] Touch, reduced-motion and WebGL fallback
- [x] Preloader + hero intro timeline
- [x] Nav + Copy email
- [x] **Gate:** owner proceeded to Phase 3

### Phase 3 — Sections ✅
- [x] Services rows + 3 demos
- [x] Process line + checklist demo
- [x] Academy: code review demo, domains, certificate card
- [x] Work (concept rows), Team (placeholders)
- [x] Contact: form + validation + success state
- [x] Ink/paper theme transitions

### Phase 4 — Polish and QA
- [x] Motion tuning (easing, timing, stagger)
- [x] Responsive pass 360 / 768 / 1280 / 1920 (CSS layout, overflow, fluid scale)
- [x] Accessibility pass, reduced motion pass (focus rings, `inert` drawer, contrast, no-JS HTML)
- [ ] Performance pass (Lighthouse mobile >= 90 — run in Chrome / CI; initial JS ~67 kB gz, WebGL lazy-loaded)
- [x] SEO: meta, OG image, JSON-LD, sitemap, robots
- [x] Legal pages (privacy, terms — marked draft placeholder for lawyer review)

### Phase 5 — Launch
- [ ] Real content swapped in (founders, contacts, logo)
- [ ] Form endpoint connected and tested
- [ ] Deploy to Vercel, custom domain, HTTPS
- [ ] Final QA on real devices

## Decisions log
| Date | Decision | Why |
|------|----------|-----|
| 2026-12-05 | Vite + vanilla TypeScript, no UI framework | Marketing site; explicit control of WebGL and scroll lifecycles |
| 2026-12-05 | One signature 3D element: particle sphere | Matches owner's request; keeps the rest restrained |
| 2026-12-05 | Palette: ink + paper + vermilion (sun/mint only in demos and sphere) | Energetic but not generic; derived from the Sarus crane |
| 2026-12-05 | v1 = public site only (no portals) | Portals are later phases of the business plan |
| 2026-12-05 | Concept builds + placeholders, no fake proof | No client projects yet |
| 2026-12-05 | Fonts: Geist, Instrument Serif (italic accent), Geist Mono | Owner can swap via CSS tokens |
| 2026-12-06 | `strict: true` in `tsconfig.json` + Prettier `singleQuote: true` | Enforces `AGENTS.md` code style |
| 2026-12-06 | WebGL chunk dynamically imported (`import('./webgl/scene')`) and `lil-gui` guarded by `import.meta.env.DEV` | Keeps initial JS bundle small (~63 KB gz) and strips dev tuning UI from production |
| 2026-12-06 | Section-owned `[data-theme="ink|paper"]` + opaque nav (`theme.ts`), no Contact sphere, sticky Services preview + mobile stack | Fixes light↔dark legibility, italic clipping, hero hierarchy, demo collisions, and mobile performance |
| 2026-12-06 | Accessible custom listbox dropdown (`dropdown.ts`) with native `<select>` truth & dark touch/no-JS fallback; dynamic width-filled infinite marquee (`marquee.ts`) | Prevents unstyled native popup clash on desktop while keeping touch UX intact; eliminates right-edge gaps and seams at 390/1366/1920/2560 px (~60 px/s) |
| 2026-12-07 | Restrained text motion system (`textMotion.ts`, `docs/TEXT_MOTION.md`) via `data-fx` attributes and copy lookup; single ticker, opacity/transform/dashoffset only | Unifies subtle editorial motion across Hero and sections 1–6, prevents italic clipping and colour-tween theme bugs, and preserves screen-reader text and reduced motion |
| 2026-12-07 | Hero cols 1–6 / sphere cols 7–12 (`site.availability`, single-string `hero.headline`), interactive `01 / BUILD` & `02 / GROW` SVG callouts, 3-column info bar (marquee removed), and Nav active dot + `scaleX` progress bar | Implements `BRAND_PITCH_PLAN.md` Prompt 1 while keeping `360/768/1280/1366/1920` above-the-fold framing, zero text/sphere overlap, canvas-local pointer raycasting, and mobile stack |
| 2026-12-07 | Added `#audience` (`Start here` split), `#belief` (`03 / Our belief` ink band with `data-fx="reveal"` + mono vermilion sign-off), renumbered `01`–`07`, Academy conversion block (`What you get`, honest terms, optional `nextIntake`, `Apply to the Academy →`), and URL hash `#contact?intent=` routing + `"What happens next"` (`contact.ts`, `nav.ts`) | Completes `BRAND_PITCH_PLAN.md` §§ 2, 4.2, 4.3, 4.4, 4.7 with section-owned themes, in-memory routing state, and synced custom/native dropdown accessibility |
| 2026-12-07 | Shared-element Team accordion (`team.ts`, `site.ts`, `hydrate.ts`) using GSAP `Flip` (`scale: false`, `nested: true`, `borderRadius`, 0.6 s `power3.inOut`) over one `.team-media` container with initials disc fallback (`photo: ''`), `expandOn: 'click'`, first open by default, header cross-fade + 40 ms detail stagger, interruptible rapid-click retargeting, mobile stacked layout (`<= 860px`), and instant reduced-motion swap | Completes `BRAND_PITCH_PLAN.md` §§ 3 (Team flags) & 4.5 without inventing unconfirmed founder bios/photos while keeping both `paper` and `ink` themes functional |
| 2026-12-07 | Brand-pitch Footer (`footer.ts`, `layout.css`, `site.ts`, `hydrate.ts`): ink theme with 32 px top-corner radius, `"Built with purpose."` mono vermilion label, `"Independent technology studio. Nagpur, India."` descriptor, top-right `#contact?intent=project` arrow (`aria-label="Start a project"`), three link columns (social items omitted unless URLs set in `site.ts`), `cqi`-fitted `SARAS` wordmark (`800` weight, `-0.02em`, `data-fx="mask"` once reveal, separate `--vermilion` dot), and `BACK TO TOP ↑` via Lenis `scrollTo(0)` | Completes `BRAND_PITCH_PLAN.md` §§ 3 (Footer) & 4.6 with zero clipping or R/A collision across `360–2560 px` and strict no-dead-links policy |
| 2026-12-07 | Synced `CONTENT.md`, `DESIGN.md`, `SPHERE_SPEC.md`, and `STATUS.md` against the implemented Brand-pitch UI; completed automated `QA_CHECKLIST.md` & § 7 verification pass | All engineering, responsive, theme, accessibility, and motion checks pass in headless Chrome; owner confirmation items remain flagged cleanly in Phase 5 |
| 2026-12-07 | Refinement pass: Team accordion all collapsed initially + `clamp` vertical padding + mono hint + pointer-threshold hover-intent (`200 ms`) & click-pin; Hero sphere scaled +15% (`min(104%, 62svh, 46vw)` desktop / subtle mobile boost); Footer `EXPLORE`/`CONNECT`/`INFORMATION` root-relative links, `aria-disabled` social placeholders, `prebuild` warning script, `1.1 rem` muted descriptor & full-width `27.5cqi` wordmark; `motionConfig.ts` (`MOTION_INTENSITY = 1`) + one-shot `ScrollTrigger` (`WeakSet`/above-viewport snap) & timed `WORD_REVEAL` | Eliminates Team hover-Flip flicker loop, prevents skipped/scrolled text replays or hidden states, keeps legal page footer links consistent, and validates zero `lil-gui`/`Sphere Tuning` in `dist/` |
| 2026-12-07 | Integrated verified founder profile for Sagar Sonewane (`src/data/founders.ts`, `public/images/founders/sagar-sonewane.webp` `800×1000` WebP) and modularized Team directory (`src/components/team/`: `FounderPortrait`, `FounderSocials`, `FounderDetails`, `FounderRow`, `TeamSection`) with continuous GSAP `Flip` photo + shared `.team-name` transitions (`0.65 s` / `0.55 s` `cubic-bezier(0.22, 1, 0.36, 1)`), `120 ms` hover-intent, `180 ms` leave grace, neutral initials fallback, and unconfirmed Founders 2–3 retained as clean `Placeholder` rows | Replaces Founder 1 placeholder with real biography, photo, and verified links (`GitHub`, `LinkedIn`, `Portfolio`, `Email`) while keeping co-founder slots honest until confirmed |
| 2026-12-08 | Refined Team 12-column expanded desktop layout & concise Sagar Sonewane copy (`src/data/founders.ts`, `FounderDetails.ts`, `TeamSection.ts`, `sections.css`): `cols 1–4` portrait (`300×375 px`, `14 px` radius, `grayscale(1) → none` + `FOUNDER / 01`), `cols 5–9` editorial text (`58ch`, `1.6` lh, 4 curated expertise tags, `44 px` social circles), `cols 10–12` top-aligned italic serif pull-quote + top-right `↘` arrow; tablet (`720–1023 px`) & mobile (`<= 719 px`) stacking; `180 ms`-delayed `10 px` upward content stagger (`50 ms`); updated founder authoring guide in `README.md` | Aligns expanded editorial balance across `360 / 768 / 1280 / 1920 px`, avoids multi-paragraph resume bloat, keeps full expertise/tech/highlights in `founders.ts` unrendered, and reports external link statuses cleanly |
| 2026-12-08 | Major site upgrade (Parts 0–5): Hero callouts now fade & disable pointer-events smoothly in lockstep with sphere dispersion (`1 - clamp(progress * 1.15)`); Services uses inner `<button>` triggers with `:focus-visible { outline-offset: -2px }` (no click outline box) and row hover tints stay flush within hairlines; redesigned `#audience` ("Two ways *in*.") into 2 equal hairline-divided panels; replaced Services demos with real founder project showcase (`src/data/projects.ts`, `src/components/founderProjects.ts`: practice portal, StudySync, LocalShare with `1,000+ downloads · Microsoft Store` verified `as of Dec 2026`, Transcribe Studio); replaced Process checklist with accessible 5-step Process Explorer (`src/components/processExplorer.ts`); replaced Work concepts with 3 clean client placeholders + `#services` link; extended `scripts/check-placeholders.mjs` to auto-generate `docs/PLACEHOLDERS.md` | Removes placeholder/concept ambiguity, grounds Services in verified live founder software, fixes pointer/focus & hairline overflow bugs, documents every remaining placeholder automatically, and confirms `lil-gui` exclusion from production bundles |
| 2026-12-08 | Updated `localshare` links in `src/data/projects.ts` and `CONTENT.md` to exactly `Website ↗` (`links.live`) and `Microsoft Store ↗` (`links.store`), removing `links.github` and `Releases ↗` | Keeps LocalShare strictly scoped to its official website and Microsoft Store listing with zero GitHub link rendered |
| 2026-12-09 | Integrated Ayush Sonewane (`src/data/founders.ts`, `public/images/founders/ayush-sonewane.webp` `800×1000` WebP) at `displayOrder: 2` and converted all 4 project screenshots (`public/images/projects/*.webp` `1200×750` `16:10` WebP, EXIF stripped, `< 150 KB`) with descriptive alt text (`imageAlt`), face-centred `imagePosition`, derived `FOUNDER / 0N` ordinals, and optional `founderStatement` widening (`cols 5–12` via `.team-item--no-statement`); kept only `founder-3` as `Placeholder`; unified `"1,000+ downloads on the Microsoft Store"` badge and extended `check-placeholders.mjs` / `docs/PLACEHOLDERS.md` | Replaces Founder 2 placeholder with real verified profile and screenshot-backed Services cards while leaving unconfirmed 3rd founder, Ayush's quote, and company email clearly tracked |

## Open questions (owner)
- [ ] Final fonts: keep Geist/Instrument Serif or match the reference's fonts (owner can check via browser DevTools → Computed)?
- [ ] Founder names, roles, photos
- [ ] Email, phone/WhatsApp, social links
- [ ] Logo: supplied, or design a simple crane-inspired mark?
- [ ] Domain name
- [ ] Analytics: none / Plausible / Vercel Analytics
- [ ] Name/trademark check for "SARAS" (known dairy brand in India) before heavy branding spend

## Risks
- WebGL performance on low-end phones → fewer points + fallback
- Over-animation hurting clarity → keep sphere as the only hero effect
- Placeholder content looking unfinished → label clearly and replace early

## Installed versions
Filled in during Phase 1 (see `TECH_STACK.md`).
