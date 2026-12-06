# STATUS.md — Living tracker

**Last updated:** 2026-12-06 · **Phase:** 4 — Optimization pass, Contact dropdown & seamless marquee complete (live Lighthouse pending)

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
