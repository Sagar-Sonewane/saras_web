# OPTIMIZATION_PASS.md — Fixes after first review

Source: owner's screenshots of the local build (6 Dec 2026). Causes below are **inferred from the screenshots** — the agent must confirm them in the code before changing anything.

## Issues, causes and fixes

### 1. Hero: the eye doesn't know where to look
**What I see:** H1 is ~5 lines tall and the sphere is just as large and bright orange, so they compete. "software that" runs into the sphere edge. Sub-copy is cut off at the fold and the buttons are not visible without scrolling. A dev tuning panel sits over the nav.
**Fix — one clear reading order:** eyebrow → headline → sub-copy → buttons → sphere (reward).
- H1: max **3 lines** at >= 1280 px. Break manually: `We build software` / `that *works*, and` / `developers who can.` Start at `clamp(2.4rem, 4.8vw, 5rem)`, line-height 1.02.
- Hero text block (eyebrow + H1 + sub + buttons) must fit inside `100svh` minus the nav, so **both buttons are visible without scrolling** on a 1080p and a 768 px-tall laptop.
- Text sits in grid columns 1–7. Sphere is anchored to columns 7–12, diameter about `min(62vh, 44vw)`, vertically aligned slightly below the headline's centre. No text over the sphere's brightest area.
- **Calm the sphere at rest:** lower point alpha and size (~25–35% less energy), warm off-white to dim sun. Vermilion/bright colour appears **only on hover or click**. Type leads; the sphere rewards curiosity.
- Add a soft left-edge fade on the sphere (shader or CSS mask) so particles never fight the headline.
- "Move your cursor" hint appears at the sphere after the headline has settled, then fades.
- Marquee: transparent with a hairline top border, text colour from theme tokens (currently renders as a grey band on the paper section).
- Dev-only tuning panel: render only when `import.meta.env.DEV` and keep it collapsed and out of the nav area.

### 2. Italic accent words are clipped
**What I see:** descenders and ascenders of the serif italic (e.g. the `y` in "Say" and "properly") are cut.
**Cause:** line-mask wrappers use `overflow: hidden` with tight line-height, which crops Instrument Serif italic overhangs.
**Fix:**
- Mask lines get vertical breathing room: `padding-block: .14em; margin-block: -.14em;` (and `padding-inline: .06em; margin-inline: -.06em` for italic overhang).
- Accent span: `display: inline-block; font-style: italic; font-size: 1.04em; padding-inline: .04em .08em; line-height: 1.05`.
- When the reveal timeline finishes, **remove the mask** (`overflow: visible`) so nothing can clip afterwards.
- Headline line-height >= 1.0 whenever an accent word is present.
- Test every headline at 360, 768, 1280 and 1920 px.

### 3. Elements go invisible during light ↔ dark changes
**What I see:** while scrolling from the Team section into Contact, the placeholder names and roles (dark text) sit on the new dark background and are almost invisible. The nav also keeps the previous section's look for a moment.
**Cause:** the page background switches globally while the previous section is still on screen, but its text colours are fixed.
**Fix — theme belongs to the section, not the page:**
- Every `<section>` has `data-theme="ink|paper"` and **its own background**. Remove any global `body` background tween.
- Theme variables are defined per `[data-theme]` (`--bg`, `--fg`, `--muted`, `--line`, `--card`). **All** text, borders, tags, rows, demos and form fields use these variables. No hard-coded colours, and no GSAP tweens that write inline `color`.
- Reveal tweens must not leave inline colour/opacity behind: use `immediateRender: false` and `clearProps: 'opacity,transform'`.
- Nav theme follows the section under the nav: one `ScrollTrigger` per section with `start: 'top 40px'`, `end: 'bottom 40px'`, `onToggle` sets `nav.dataset.theme`.
- **Nav background becomes opaque** (theme `--bg`, 1 px hairline). Right now content ghosts through it (e.g. "01 / What we do", "11 domains", a button).
- Call `ScrollTrigger.refresh()` after fonts load and after any layout-changing demo.
- Section edges are clean and hard (no overlap, no negative margins between sections).

### 4. Sphere in the Contact section
**Recommendation: remove it.** The dispersed dust sits behind the headline, email and form, reads as noise, and lowers legibility. The hero already owns the sphere.
- If a bookend is wanted later: a small, static, low-opacity (<= 0.25) sphere placed **beside** the footer wordmark, never behind text or fields. Not part of this pass.
- Remove its ScrollTrigger and uniforms branch; dispose resources when leaving the hero.

### 5. Mobile and compact layouts
**Recommendation: don't just hide it — swap it for a lighter, separate block, with a static fallback.**
- <= 860 px: hero becomes a **stack**. Sphere block first (height ~`42svh`, own space, `touch-action: pan-y` so scrolling is never blocked), then eyebrow, H1, sub, buttons. No text over the canvas. H1 `clamp(2.3rem, 10.5vw, 3.4rem)`.
- Mobile sphere: ~5,000 points, DPR cap 1.5, no hover distortion; gentle idle breathing + **tap ripple**; render only while visible.
- **Static fallback** (CSS/canvas dotted sphere or a pre-rendered WebP) when: `prefers-reduced-motion`, `navigator.deviceMemory <= 4`, `hardwareConcurrency <= 4`, WebGL fails/context lost, data-saver on, or measured FPS < 30 for 2 s.
- Sphere is created only in the hero; never mounted for other sections on mobile.
- Check safe-area insets and 100svh on iOS Safari.

### 6. Services rows: hover demo collides with neighbours
**What I see:** the demo card overlaps the tags of the Web row and AI row, and the hovered row shifts/rewraps its text.
**Fix:** desktop gets a **fixed preview panel** in the right column (sticky within the section) that swaps content on hover/focus; rows never move or resize. Mobile: demo appears inline under the row when tapped (accordion), pushing content down.
- Also make rows keyboard-focusable with the same preview behaviour.

### 7. Smaller items
- Team rows: placeholder text "(Placeholder)" inside the big name makes it wrap to two lines. Show `Founder name` large, put a small `Placeholder` tag beside it.
- Academy: certificate card and "Express interest" button sit awkwardly side by side. Put the button under the card, or in the left column beneath the paragraph.
- Contact: hide the dev email `hello@example.com` before launch (pending real details).

## Spec updates (keep docs consistent)
- `DESIGN.md` §6 Hero: text block cols 1–7, sphere cols 7–12, 3-line H1, buttons above the fold.
- `DESIGN.md` §6 Contact: no sphere.
- `SPHERE_SPEC.md`: remove the Contact bookend; add "calm at rest, energy on interaction" and the mobile rules above.
- `AGENTS.md`: add rule "Theme variables only; never hard-code colours or tween `color` inline."

## Paste-ready prompt for Antigravity

> Read OPTIMIZATION_PASS.md, DESIGN.md, SPHERE_SPEC.md and AGENTS.md. Confirm each cause in the code first, then implement issues 1–7 in this order: (3) section-owned themes + opaque nav, (2) italic clipping, (1) hero rework, (6) services preview panel, (5) mobile hero + fallbacks, (4) remove contact sphere, (7) small items. Do not change copy. Keep the sphere's hover distortion, click ripple and scroll dispersion. After each issue, test at 360, 768, 1280 and 1920 px with reduced motion on and off, update STATUS.md, and list anything you could not fix.

## Acceptance checklist
- [ ] Hero at 1920×1080 and 1366×768: eyebrow, 3-line H1, sub-copy and both buttons visible without scrolling; sphere clearly secondary at rest.
- [ ] No clipped descenders/ascenders on any italic word at any width.
- [ ] Scrolling slowly through every section boundary in both directions: no text ever dark-on-dark or light-on-light.
- [ ] Nothing shows through the nav.
- [ ] Contact has no sphere; form and email fully legible.
- [ ] Mobile: no sphere behind text, no layout shift, scroll never blocked; fallback works when WebGL is disabled.
- [ ] Services rows don't move on hover; keyboard focus shows the same preview.
- [ ] No dev panel in production build.

## Screenshots to send back after the pass
Hero (1920 and 1366 wide), mobile hero (390 wide), each section boundary mid-scroll (Team→Contact, Hero→Services), Services hover state, Contact.
