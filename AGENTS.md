# AGENTS.md — Rules for the coding agent (Antigravity)

Read `README.md`, `DESIGN.md`, `SPHERE_SPEC.md`, `TECH_STACK.md`, `ARCHITECTURE.md` and `CONTENT.md` before writing code.
After every work session, update `STATUS.md` (tick tasks, log decisions, list open questions).

## Mission
Build a professional, handcrafted, hero-centric company website. It must **not** look like a generic AI-generated template.

## Hard rules (never break)
1. **Stack is fixed:** Vite + TypeScript (vanilla), Three.js, GSAP + ScrollTrigger, Lenis. No React/Next/Tailwind unless the owner changes `TECH_STACK.md`.
2. **No generic AI look.** Forbidden: purple/blue gradient backgrounds, glassmorphism cards, three-equal-icon-cards rows, emoji as icons, stock illustrations, centred "Welcome to the future" heroes, lorem ipsum, neon glows on everything.
3. **One signature effect.** The particle sphere is the star. Every other animation is restrained and purposeful (text mask reveals, number counters, small live demos).
4. **Copy comes only from `src/content/site.ts`** (mirrors `CONTENT.md`). No hard-coded text in components.
5. **No invented proof.** No fake clients, testimonials, metrics, awards or "registered LLP" claims. Placeholders are labelled "Placeholder" or "Concept".
6. **Accessibility is not optional:** semantic HTML, keyboard focus states, `prefers-reduced-motion` support, AA contrast, alt text, one `<h1>`.
7. **Performance budget:** Lighthouse mobile >= 90 performance, LCP < 2.5 s, no layout shift from fonts or canvas. See `QA_CHECKLIST.md`.
8. **One animation driver:** a single `gsap.ticker` loop drives Lenis, ScrollTrigger and the WebGL render. No second `requestAnimationFrame` loop.
9. **Clean up:** every module that creates listeners, observers, ScrollTriggers or GPU resources exports a `destroy()`.
10. **Fonts are self-hosted via Fontsource.** No Google Fonts `<link>`.

## Code style
- TypeScript `strict: true`. No `any` without a comment explaining why.
- Small modules, one responsibility each (see `ARCHITECTURE.md`).
- CSS custom properties from `tokens.css` only; no magic colours or font sizes in components.
- Theme variables only (`[data-theme="ink|paper"]`); never hard-code colours or tween `color` inline.
- Text effects only through `textMotion.ts` using `data-fx` attributes; never tween colour.
- Prettier defaults + single quotes. Descriptive names. Comments explain *why*, not *what*.
- Commit messages: `feat(hero): ...`, `fix(sphere): ...`, `chore: ...`.

## Definition of done (per task)
- Works at 360, 768, 1280 and 1920 px widths.
- Works with mouse, touch and keyboard.
- Works with `prefers-reduced-motion: reduce` (static or minimal motion, nothing broken).
- No console errors or warnings.
- `npm run build` passes.
- `STATUS.md` updated.

## When unsure
Prefer the simpler, calmer option. If a decision changes design, stack or scope, write it in `STATUS.md` under "Decisions" and under "Open questions" if the owner must answer.
