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

**Theme:** Section-owned `data-theme="ink|paper"` on `main > section` — dark ink Hero, paper Start here / Services / Process, ink Our belief / Academy, paper Work / Team, ink Contact / Footer. Header switches `data-theme` automatically to match the section underneath. No OS dark-mode switching in v1.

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

**Nav (fixed):** Top 2 px vermilion scroll progress line (`scaleX`) · left wordmark `SARAS` + small vermilion dot · centre anchor links (Services, Process, Academy, Work, Team) with vermilion dot on active link via ScrollTrigger · right `"Let’s talk ↗"` ghost pill to `#contact?intent=project`. Becomes a minimal `inert`-backed drawer on mobile. Uses an opaque theme-matched background (`--bg`, 1 px hairline) and switches `data-theme` to match the section underneath.

**0 · Hero (100svh, ink):** text block in columns 1–6 (eyebrow with pulsing vermilion dot → 3-line H1 with italic accent → sub-copy → primary pill CTA + secondary text link above the fold across 1280, 1366×768 and 1920). Sphere container anchored to columns 7–12 (`min(104%, 62svh, 46vw)`, +15% over original) with interactive SVG/HTML callout links (`01 / BUILD` → `#services`, `02 / GROW` → `#academy`) hidden `<= 860px` and pointer-proximity brightened; cursor hint `"Move to interact"` fades out on first interaction or after 8 s. On `<= 860px`, sphere stacks above copy. Bottom bar: 3-column info strip (`Based in Nagpur, India` · live availability dot from `site.availability` · `Scroll to explore ↓`) over a top hairline border.

**Start here · Audience split (paper):** section label `"Start here"` + H2 `"Two ways *in*."` (`data-fx="mask"`), followed by two equal side-by-side panels (`>= 900 px`, stacked `< 900 px`) separated by a `1 px` vertical hairline (no cards or shadows). Left (`FOR BUSINESSES`) presents `"Need something built?"`, 3 vermilion-tick lines, primary `"Start a project →"` pill (`#contact?intent=project`), and micro-copy; right (`FOR LEARNERS`) presents `"Want to learn on real projects?"`, 3 vermilion-tick lines, ghost `"Apply to the Academy →"` pill (`#contact?intent=academy`), and micro-copy; centred `"Not sure yet? Say hi →"` (`#contact?intent=other`) below. Hover (`pointer: fine`) applies `var(--card)` (`--paper-2`) strictly inside panel width with a `4 px` arrow nudge.

**1 · Services (paper, `01 / What we build`):** label + H2 on columns 1–6. Below, three interactive rows (`Web`, `Mobile & desktop apps`, `AI & automation`) using inner `<button>` triggers (`:focus-visible` with `outline-offset: -2px`, hover/active tint strictly inside hairlines, zero text indent). Right column shows a sticky fixed-height (`675 px`) `"Built by our founders"` panel displaying real founder projects from `src/data/projects.ts` (`Verbal ability practice portal` & `StudySync` tabs under Web; `LocalShare` with verified `1,000+ downloads on the Microsoft Store` `as of Dec 2026` badge under Mobile & desktop apps; `Transcribe Studio` under AI & automation) with `16:10` WebP screenshots (`public/images/projects/*.webp`) and descriptive alt text (or neutral initials fallback), facts, tags, and verified external links (`target="_blank" rel="noopener noreferrer"`), swapping cleanly with a `300 ms` fade+`10 px` rise (inline accordion on `<= 1024 px`). "Also available" line underneath.

**2 · Process (paper, `02 / How we work`):** H2 left, clickable horizontal-fill rail (`scaleX` `500 ms expo.out`), and 2-column Process Explorer: accessible vertical `role="tablist"` (`01 Listen`–`05 Ship`, arrow-key & fine-pointer hover support) in columns `1–5` paired with a fixed-height `role="tabpanel"` in columns `6–12` (`"Step 0X · Name"`, `"YOU RECEIVE"`, `"WE DO"` / `"YOU DO"` columns, and pure HTML/CSS `"Illustration · sample data"` card — including 5 status dots on Step 04 `Test` filling sequentially on first reveal), swapping via `150 ms` fade-out + `350 ms` `12 px` rise (accordion on `<= 900 px`).

**3 · Our belief (ink, `03 / Our belief`):** breathing band between Process and Academy with bottom hairline border; mono label left, editorial statement right with scroll-scrubbed word reveal (`data-fx="reveal"`), mono vermilion sign-off `"Built with purpose."`.

**4 · Academy (ink, `04 / SARAS Academy`):** H2 + enlarged scroll-reveal paragraph left. Right: mentor code-review demo (small diff with a comment). Below: 11 domains as a wrapping list of mono tags + 10-step programme flow; then certificate card + disclaimer left (`col-1-6`) paired with conversion block right (`col-7-12`: `"What you get"` 3 lines, honest-terms line, optional `nextIntake` mono line rendered only when set, `"Apply to the Academy →"` CTA to `#contact?intent=academy`).

**5 · Work (paper, `05 / In the lab`):** `"What we’re *making*."` Intro states that first client case studies will appear here with `"See founder projects ↑"` link to `#services`, followed by three clean placeholder rows (`Client project 01–03 · placeholder`, `Placeholder` tag, `"Coming soon"` mono status) with hairline-flush hover tint and zero text shift.

**6 · Team (paper, `06 / The team`):** `"Meet the minds behind SARAS. United by curiosity, driven by purpose, and committed to building technology that matters."` and muted mono hint (`"Hover or tap a name to meet them"` / `"Tap a name to meet them"`, fading out after first interaction). Founder directory data lives in `src/data/founders.ts` (`FounderProfile` schema) rendered through modular `src/components/team/` components (`FounderPortrait`, `FounderSocials`, `FounderDetails`, `FounderRow`, `TeamSection`). All rows start collapsed (`padding-block: clamp(20px, 2.2vw, 32px)` collapsed, `clamp(28px, 3vw, 44px)` expanded, uniform horizontal padding): collapsed rows show a `64 px` circular `grayscale(1)` portrait (`object-position: 50% 18%` or neutral initials disc fallback), shared `.team-name`, role, one-line `shortBio`, and `↗` arrow (`300 ms` rotation to `↘`). Expanded desktop (`>= 1024 px`) uses a **12-column grid**: columns `1–4` hold the `300 × 375 px` (`272 × 340 px` at `1024–1159 px`) `4:5` rounded (`14 px`) full-color portrait (`filter: none`, `650 ms cubic-bezier(0.22, 1, 0.36, 1)`) + `FOUNDER / 0N` mono caption (derived from `displayOrder`) directly below; columns `5–9` hold the designation kicker, smoothly scaled `.team-name`, italic serif personal headline, single-paragraph bio (`max-width: 58ch; line-height: 1.6`), up to 4 curated expertise tags (`displayExpertise`), and `44 px` circular social links (widening to columns `5–12` via `.team-item--no-statement` when `founderStatement` is omitted); columns `10–12` place the top-right `↘` arrow vertically aligned with the designation label and, when provided, the italic serif pull-quote (`clamp(1.25rem, 1.8vw, 1.6rem)`, vermilion rule) top-aligned with the name. On tablet (`720–1023 px`, `220 × 275 px` portrait), the pull-quote drops directly below the bio; on mobile (`<= 719 px`), layout stacks portrait + caption on top, followed by text, pull-quote, tags, and `44 px` social icons. Desktop `pointer: fine` opens on hover (`120 ms` intent on >2 px real pointer move, ignored during Flip or when pinned; `180 ms` list leave grace) and pins on click; touch/keyboard (`Enter`/`Space`) toggle and pin. GSAP `Flip` (`scale: false`, `nested: true`, `650 ms` open / `550 ms` reverse, `cubic-bezier(0.22, 1, 0.36, 1)`) animates row height, `.team-media` bounds + `borderRadius`, and shared `.team-name` fontSize/position continuously, followed by a `180 ms`-delayed `10 px` upward editorial entrance (`50 ms` stagger across bio, pull-quote, tags, and social icons).

**7 · Contact (ink, `07 / Get in touch`):** giant "Got an idea? *Say hi.*", intent-aware sub-line & custom accessible `"I’m here for"` dropdown preselected from `#contact?intent=project|academy|other` (on load and `hashchange`), plus `"What happens next"` numbered list under the form and copyable contact email once configured (`emailRow` hidden while `hello@example.com`). No sphere behind Contact.

**Footer (ink):** `32 px` top-corner radius (`24 px` on `<= 640 px`) with `1 px` top hairline border; top row shows `"Built with purpose."` (mono vermilion) + two-line muted body descriptor (`1.1 rem`: `"Independent technology studio."` / `"Nagpur, India."`) left and circular `↗` CTA (`/#contact?intent=project`, `aria-label="Start a project"`) right; hairline divider above 3-column root-relative link grid (`EXPLORE`, `CONNECT` with `aria-disabled="true"` / `data-placeholder="true"` while social `href`s are blank, `INFORMATION`); full-width container-query-fitted `SARAS` wordmark (`800` weight, `-0.02 em` tracking, `cqi` scaled so wordmark + dot reach container right edge, one-shot `mask` rise) + separate `--vermilion` dot; bottom row with `© 2026 SARAS Technologies` and `BACK TO TOP ↑` via Lenis (native fallback). Shared identically across `/privacy.html` and `/terms.html` without entrance animation.

## 7. Components
- **Button primary:** vermilion fill, text white, pill radius, 14×26 padding, magnetic hover (desktop only), arrow nudges 4 px on hover.
- **Button ghost:** 1.5 px outline in current text colour.
- **Label:** mono, uppercase, vermilion (`--label-accent`), format `01 / What we build`.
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
| Text motion | Play-once `mask` rise (word split), `scramble` decode, `type`, `odo`, `squiggle`, and one-shot timed `word reveal` via `src/components/textMotion.ts` & `motionConfig.ts` (never tweens `color`; snaps above-viewport elements cleanly) |
| Themes | Section-owned `data-theme="ink|paper"` surfaces; fixed opaque header syncs live `getBoundingClientRect()` bounds on scroll & `ScrollTrigger` refresh |
| Team accordion | GSAP `Flip` shared-element transition (`scale: false`, `nested: true`, `0.65 s` open / `0.55 s` reverse, `cubic-bezier(0.22, 1, 0.36, 1)`, `borderRadius` + shared `fontSize`), `500 ms` grayscale→color portrait transition, `180 ms`-delayed `450 ms` text reveal (`12 px`), `50 ms` tag stagger |
| Rows | Hover tint, arrow nudge, demo slide-in |
| Process line | Draws with scroll (scrub) |
| Buttons | Magnetic (`pointer: fine` only) |
| Sphere | See `SPHERE_SPEC.md` |
| Smooth scroll | Lenis, `lerp ~0.09`; disabled for reduced motion |

Reduced motion: no preloader, no wipes, no parallax; reveals become instant fades; sphere becomes static and non-reactive.

## 9. Imagery and assets needed
- Wordmark/logo mark (crane-inspired, simple, works at 24 px). Until supplied, text wordmark `SARAS` + vermilion dot.
- `favicon.svg`, `apple-touch-icon.png`, `og.jpg` (1200×630, ink background, sphere still + wordmark).
- Founder portraits in `public/images/founders/*.webp` (`4:5` portrait aspect ratio, `800×1000` WebP, optional `imagePosition` per founder): Sagar Sonewane (`sagar-sonewane.webp`) and Ayush Sonewane (`ayush-sonewane.webp`) live, with row 3 (`founder-3`) marked `Placeholder` (neutral initials disc until confirmed).
- Project showcase screenshots in `public/images/projects/*.webp` (`16:10`, `1200×750` WebP): `practice-portal.webp`, `studysync.webp`, `localshare.webp`, and `transcribe-studio.webp`.
- No stock photos or invented faces. Decorative/conceptual artwork is generated in code (CSS/SVG/WebGL).
