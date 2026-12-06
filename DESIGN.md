# DESIGN.md — Visual system

Reference studied: deckerj.com (structure and approach only — **do not copy** its layout, assets, copy or code).

## 1. What we take from the reference (principles)
- **One idea per section:** numbered label + confident headline + one short paragraph + one live mini-demo.
- **Show, don't claim:** small believable UI demos instead of stock icons.
- **Human headlines:** sentence case, full stops, specific, a little witty.
- **One signature craft object** (for us: the particle sphere).
- **Restraint:** lots of space, hairline dividers, tiny nav, a "Copy email" action.

## 2. Anti-patterns
Purple/blue gradients · glass cards · equal three-card grids · emoji icons · stock art · centred hero text on a blob · drop-shadow soup · more than one accent colour in the main layout · animating everything.

## 3. Colour tokens (`src/styles/tokens.css`)

```css
:root {
  /* surfaces */
  --paper:   #F4F0E8;  /* light sections */
  --paper-2: #EAE4D8;  /* subtle panels, hover rows */
  --ink:     #0E0D14;  /* hero + dark sections, body text on paper */
  --ink-2:   #1A1824;  /* panels on ink */

  /* text */
  --text-on-paper: #14121C;
  --muted-on-paper:#5E5A6B;
  --text-on-ink:   #F4EEE4;
  --muted-on-ink:  #A7A2B6;

  /* lines */
  --line-on-paper: rgba(20,18,28,.14);
  --line-on-ink:   rgba(244,238,228,.16);

  /* accents */
  --vermilion: #FF4B2B;  /* THE accent: buttons, labels, key words, sphere core */
  --sun:       #FFC53D;  /* sphere highlights, tiny demo details only */
  --mint:      #2FE0A0;  /* success states in demos only */
}
```
Rules: vermilion is the only accent used in layout. Sun and mint live inside demos and the sphere. Contrast of text on both surfaces must pass WCAG AA.

**Theme:** v1 ships one fixed theme — dark ink hero, then paper sections, then ink contact/footer. No OS dark-mode switching in v1.

## 4. Typography

| Role | Font | Weight | Use |
|------|------|--------|-----|
| Display + body | **Geist** (variable) | 400–700 | Headlines, paragraphs, UI |
| Accent | **Instrument Serif** *italic* | 400 | **One** word per headline, max |
| Labels / code | **Geist Mono** (variable) | 400–500 | Numbered labels, tags, demos |

Fonts are tokens, so they can be swapped if the owner supplies the reference fonts later:
```css
--font-sans:  'Geist Variable', ui-sans-serif, system-ui, sans-serif;
--font-serif: 'Instrument Serif', Georgia, serif;
--font-mono:  'Geist Mono Variable', ui-monospace, monospace;
```

Scale (fluid):
```css
--fs-hero:  clamp(2.8rem, 7.2vw, 7rem);   /* line-height .95, tracking -0.035em, weight 600 */
--fs-h2:    clamp(2.2rem, 5vw, 4.5rem);   /* lh 1, tracking -0.03em */
--fs-h3:    clamp(1.4rem, 2.2vw, 2rem);
--fs-body:  clamp(1rem, 1.1vw, 1.125rem); /* lh 1.6 */
--fs-small: .875rem;
--fs-label: .75rem;                        /* mono, uppercase, tracking .12em */
```
Use `text-wrap: balance` on headlines and `text-wrap: pretty` on paragraphs. Use `font-display: swap` with size-adjusted fallbacks to avoid layout shift.

## 5. Grid and spacing
- 12-column grid, `max-width: 1320px`, side padding `clamp(20px, 5vw, 64px)`, gutter 24 px.
- 8-pt spacing scale: 8 / 16 / 24 / 32 / 48 / 64 / 96 / 128.
- Section vertical padding: `clamp(96px, 14vw, 180px)`.
- Headlines **left-aligned**, starting on column 1; body copy on columns 1–5 or 7–11; demos fill the opposite side. Alternate sides per section.
- Hairline dividers (1 px) between rows instead of boxed cards.

## 6. Layout per section

**Nav (fixed):** left wordmark `SARAS` + small vermilion dot · centre/right anchor links (Services, Process, Academy, Work, Contact) · right "Copy email" button. Becomes a minimal menu on mobile. Uses an opaque theme-matched background (`--bg`, 1 px hairline) and switches `data-theme` to match the section underneath.

**0 · Hero (100svh, ink):** text block in columns 1–7 (eyebrow → 3-line H1 → sub-copy → both buttons above the fold at 1920×1080 and 1366×768). Sphere anchored to columns 7–12 (`min(62vh, 44vw)`), calm at rest with a soft left-edge fade; vermilion energy appears on hover/click. On `<= 860px`, hero stacks with a `~42svh` sphere block above the copy. Bottom edge: transparent technologies marquee with hairline top border. Cursor hint "Move your cursor" fades in once near the sphere, then away.

**1 · Services (paper):** label + H2 on columns 1–6. Below, three full-width **rows** (not cards): big service name left, one-line description centre, tags right, hairline between. Hovering a row slides in a small live demo on the right (typing browser / phone / chat bubble) and tints the row `--paper-2`. "Also available" line underneath.

**2 · Process (paper):** H2 left, five steps (Listen · Plan · Build · Test · Ship) along a horizontal line that draws on scroll. Right/below: a "release checklist" demo whose checks tick as each step enters view. Marked "Sample project · demo data".

**3 · Academy (ink):** H2 + paragraph left. Right: mentor code-review demo (small diff with a comment). Below: 11 domains as a wrapping list of mono tags; then a tilting certificate card with QR and "Verification — coming soon".

**4 · Work (paper):** "In the lab." Three concept rows (title, one line, `Concept` badge, "Case study — coming soon"). Hovering a row shows a simple abstract gradient preview. Honest framing, no fake logos.

**5 · Team (paper):** rows: name placeholder, role placeholder, one-line note. Photos optional; use initials discs until real photos exist.

**6 · Contact (ink):** giant "Got an idea? *Say hi.*", short form (name, email, I'm here for, message), and contact email once real details are configured (hidden while placeholder). No sphere behind Contact. Footer with tagline, Nagpur, ©, "Designed & coded in Nagpur".

## 7. Components
- **Button primary:** vermilion fill, text white, pill radius, 14×26 padding, magnetic hover (desktop only), arrow nudges 4 px on hover.
- **Button ghost:** 1.5 px outline in current text colour.
- **Label:** mono, uppercase, vermilion, format `01 / What we do`.
- **Row:** 1 px top border, 32 px vertical padding, hover tint + slight indent.
- **Tag:** mono 12 px, 1 px border, radius 99 px.
- **Demo frame:** 1 px border, radius 14 px, subtle header dots in muted ink, content in mono/sans. Always labelled with what it is ("Sample", "Concept", "Demo data").
- **Form field:** underline-only inputs, mono floating labels, vermilion focus line, inline validation text.
- **Focus ring:** 2 px vermilion outline, 3 px offset, always visible for keyboard users.

## 8. Motion system
Easings: `expo.out` (reveals), `power3.inOut` (wipes), `elastic.out(1,.4)` (magnetic return only).
Durations: micro 0.2–0.35 s · reveal 0.9–1.2 s · section wipe 0.8 s.

| Where | Effect |
|-------|--------|
| Page load | Short preloader (wordmark draws, 1.2 s max) → clip-path wipe → hero text lines rise from masks, sphere fades/assembles in |
| Headlines | Line-by-line mask reveal (SplitText or manual spans) on enter |
| Sections | Background colour wipe between ink and paper tied to scroll |
| Rows | Hover tint, indent, demo slide-in |
| Process line | Draws with scroll (scrub) |
| Counters | Count up once on enter |
| Buttons | Magnetic (pointer: fine only) |
| Sphere | See `SPHERE_SPEC.md` |
| Smooth scroll | Lenis, `lerp ~0.09`; disabled for reduced motion |

Reduced motion: no preloader, no wipes, no parallax; reveals become instant fades; sphere becomes static and non-reactive.

## 9. Imagery and assets needed
- Wordmark/logo mark (crane-inspired, simple, works at 24 px). Until supplied, text wordmark `SARAS` + vermilion dot.
- `favicon.svg`, `apple-touch-icon.png`, `og.jpg` (1200×630, ink background, sphere still + wordmark).
- Founder photos (optional, later).
- No stock photos. Any imagery is generated in code (CSS/SVG/WebGL).
