# BRAND_PITCH_PLAN.md — Make the site feel like a brand pitch

Inputs: owner's mockups for the hero, footer and founders section. Typography in the mockups is representational: **use the project's fonts** (Geist, Instrument Serif italic, Geist Mono).
Apply on top of the current build, after OPTIMIZATION_PASS.md and the text-effects pass.

---

## 1. The core

**What SARAS is:** an independent technology studio in Nagpur that builds products for businesses **and** builders for the industry. One idea, two audiences. That duality is the brand; it is what a generic agency site cannot say.

**Positioning statement (internal):** SARAS builds reliable websites, apps and AI tools for ambitious businesses, and trains the next generation of developers on that same real work.

**Brand platform**
- Promise line: **Built with purpose.** (from the footer mockup, now used site-wide as the sign-off)
- Tagline (unchanged): Engineering Ideas. Empowering Businesses.
- Three pillars, used as a repeating rhythm in copy: **Build real. Mentor always. Ship honestly.**
- Voice: plain, confident, human, specific. Short sentences. Verbs over adjectives.
- Avoid: "digital impact", "cutting-edge", "innovative solutions", "leverage", "synergy", "world-class".

**Two audiences, two jobs**

| | Businesses (clients) | Learners (trainees) |
|---|---|---|
| Who | Small and medium businesses, startups, local retailers, institutions | Students and early developers |
| Want | Reliable delivery, clarity, fair price, someone accountable | Real project experience, a mentor, a credible certificate, a path to work |
| Fear | Agencies that vanish, bloated quotes, jargon | Unpaid busywork, worthless certificates |
| Must see | How we work, who we are, what we are building, easy contact | Programme flow, domains, mentor reviews, certificate, honest terms |
| Primary CTA | Let's build together → | Apply to the Academy → |

**Proof strategy (no fake proof):** real founders with real faces, a transparent process, concept builds labelled as concepts, mentorship *shown* through a demo, and a slot ready to turn concepts into case studies as real projects land.

---

## 2. Page flow = pitch deck

| Slide | Section | Its job | Section label |
|---|---|---|---|
| Cover | Hero | Say who we are in one breath, give both audiences a door | — |
| Audience | Two ways in (new) | Route clients and learners in one glance | Start here |
| Solution | What we build | Three service rows backed by real founder projects (`src/data/projects.ts`) | 01 / What we build |
| Method | How we work | Remove fear: interactive 5-step Process Explorer | 02 / How we work |
| Belief | Our belief (new) | The idea that connects services and Academy | 03 / Our belief |
| Second pillar | SARAS Academy | Convince and convert trainees | 04 / SARAS Academy |
| Proof (in progress) | In the lab | Reserved client case-study placeholders | 05 / In the lab |
| People | The team | Faces and credibility | 06 / The team |
| Ask | Get in touch | One form, two tracks | 07 / Get in touch |
| Sign-off | Footer | Brand mic-drop | — |

Rhythm for every section: label → headline → one-line intro → content → one text CTA. Each CTA says what happens next.

---

## 3. Mockups: adopt, improve, flag

### Hero
**Adopt:** eyebrow "Independent technology studio" with a vermilion dot; italic serif accent word in the headline; sub-copy; primary pill CTA + secondary text link; sphere on the right with two labelled leader-line callouts (01 / BUILD, 02 / …); "Move to interact" hint under the sphere; bottom info bar (Based in Nagpur, India · Available for projects · Scroll to explore ↓); nav ending in a "Let's talk ↗" pill.

**Improve:**
1. **Headline.** "Digital impact" is vague and could belong to any agency, and it talks only to clients. Recommended: **"We build software that *works*, and developers who can."** It carries both audiences and matches the footer promise. To use the owner's mockup headline instead, change one string in `site.ts`: `We turn ideas into digital *impact*.`
2. **Second callout:** "02 / EVOLVE" becomes **"02 / GROW"** and links to the Academy. Callout 01 links to Services. The callouts become real navigation, not decoration.
3. **Secondary CTA:** "Explore our work ↗" becomes **"See what we're building ↗"** (links to In the lab). There are no client projects yet, so the label must not imply there are.
4. **Marquee is removed.** The info bar replaces it. (This also makes the earlier marquee fix obsolete.)
5. "Available for projects" is driven by a `site.availability` flag (`true/false`) so it is never stale.

### Footer
**Adopt:** "Built with purpose." label, short descriptor, top-right arrow, three link columns, giant SARAS wordmark with the vermilion dot, copyright + Back to top.
**Improve:** the wordmark letters R and A touch/overlap in the mockup, so use tighter but safe tracking (-0.02em), fit it to the container width, and never clip it. The top-right arrow links to #contact with `aria-label="Start a project"`. Show only social links that really exist (no dead links). Link text: Services, Work, Academy, Team / LinkedIn, GitHub, Instagram / Privacy, Terms, Contact.

### Team
**Adopt:** accordion of founders. Collapsed: circular avatar + name + role + arrow. Expanded: large rounded portrait, "Meet the founder" label, name, role, italic one-liner, bio, tags, social icons. The **same photograph** moves, resizes and changes its corner radius continuously (shared-element transition).
**Flags (owner must confirm before launch):**
- The mockup lists Sagar Sonewane, Aarav Sharma and Aditya Patil. Confirm that all three are real co-founders, that these are their real roles, and that they agree to be listed.
- Use **real photos of the real people**. No stock or AI-generated faces: on a brand-pitch site this destroys trust. Without a photo, use an initials disc.
- Bios, tags and links must be written or approved by each person.

---

## 4. Specs

### 4.1 Hero
- Grid: text in columns 1–6, sphere in columns 7–12. Height 100svh minus nav and info bar.
- Order of reading: eyebrow → H1 (3 lines max) → sub (max 38ch per line, 2–3 lines) → CTAs → sphere.
- Callouts: 8px vermilion dot + 1px leader line (hairline, 50% opacity) + mono 11px label. Callout 1 at about 72% x / 14% y of the sphere box, line goes up-right then horizontal 60px. Callout 2 at about 14% x / 82% y, line goes down-left then horizontal left. Hover near a callout or its target brightens the label; click scrolls to the section.
- "Move to interact" mono hint under the sphere; fades out after the first pointer interaction or after 8 s.
- Info bar: 3-column grid, mono 12px uppercase, muted, hairline top, 56px high. Green dot (mint) before "Available for projects".
- Mobile (<= 860px): stack (sphere block first, per OPTIMIZATION_PASS.md); hide callouts; info bar becomes two lines: location + availability; hide "Scroll to explore".

### 4.2 Audience split ("Start here")
- Section label `"Start here"` + `H2` `"Two ways *in*."` (`mask` rise), followed by two equal side-by-side panels (`>= 900px`, stacked on mobile) separated by a `1px` vertical hairline, zero boxed cards or shadows:
  - **Left (`FOR BUSINESSES`)**: *"Need something built?"*, copy, 3 vermilion-tick bullets (`Websites and web apps`, `Mobile and desktop apps`, `AI and automation`), primary pill **"Start a project →"** (`#contact?intent=project`), micro-text *"Tell us what you need. We reply with questions or a call slot."*
  - **Right (`FOR LEARNERS`)**: *"Want to learn on real projects?"*, copy, 3 vermilion-tick bullets (`11 domains to choose from`, `Weekly code reviews`, `Certificate with QR verification (coming soon)`), ghost pill **"Apply to the Academy →"** (`#contact?intent=academy`), micro-text *"Structured learning. Terms are shared upfront."*
- Below panels: centred link **"Not sure yet? Say hi →"** (`#contact?intent=other`). Hover applies soft `--paper-2` (`--card`) inside panel bounds + `4px` arrow nudge. Clicking routes with the matching intent (see 4.7).

### 4.3 Our belief
- One big sentence using the scroll-reveal text effect: "We believe good software and good developers are built the same way: on real work, with honest feedback."
- Sign-off in mono vermilion: "Built with purpose."
- Sits on ink between Process and Academy so the page rhythm goes paper / paper / ink.

### 4.4 Academy conversion block
Add under the existing paragraph, demo, domains and flow:
- "What you get" as three short lines: Real projects, supervised · A dedicated mentor and weekly reviews · A certificate with a QR you can verify (verification coming soon).
- Honest-terms line: "Internships are structured learning. Any stipend or offer depends on the programme and the project, and we say so upfront."
- CTA: **Apply to the Academy →** (intent = internship).
- Optional `academy.nextIntake` in `site.ts`; render a mono line "Next intake: …" only if the value exists. Never show a made-up date.

### 4.5 Team editorial directory (shared-element)
- Data in `src/data/founders.ts` (`FounderProfile` schema: `id`, `name`, `role`, `department`, `location`, `shortBio`, `headline`, `bio[]`, `displayExpertise?[]`, `expertise[]`, `technologies[]`, `professionalHighlights[]`, `founderStatement`, `image`, `initials`, `socialLinks{linkedin, github, portfolio, email}`, `displayOrder`, `featured`, `badge?`) consumed by `src/content/site.ts`. Rendered via `src/components/team/` (`FounderPortrait`, `FounderSocials`, `FounderDetails`, `FounderRow`, `TeamSection`).
- Collapsed row: vertical padding `clamp(20px, 2.2vw, 32px)` top/bottom, avatar 64px circle (`border-radius: 32px`, `grayscale(1)` on real photos, neutral initials disc fallback), shared `.team-name`, role, one-line short bio, arrow `↗` (rotates 300ms to `↘` when open), matching horizontal padding across states.
- Expanded desktop (`>= 1024px`, 12-column grid): vertical padding `clamp(28px, 3vw, 44px)` top/bottom; **columns 1–4** hold full-color 4:5 portrait (`300 × 375 px`, `272 × 340 px` at `1024–1159px`, `14 px` radius, `grayscale(1) → none` over `650ms cubic-bezier(0.22, 1, 0.36, 1)`) + `FOUNDER / 0N` mono caption below; **columns 5–9** hold designation kicker, shared `.team-name`, italic serif personal headline, single-paragraph bio (`58ch`, `line-height: 1.6`), up to 4 curated expertise tags, and `44 px` circular social icons; **columns 10–12** hold top-right arrow aligned with designation label and italic serif pull-quote (`clamp(1.25rem, 1.8vw, 1.6rem)`, vermilion rule) top-aligned with the name. **Tablet (`720–1023px`)**: `220 × 275 px` portrait left, pull-quote drops below the bio. **Mobile (`<= 719px`)**: portrait (`4/5`, `max-width: 320px`) on top, followed by text, pull-quote, tags, and `44 px` social icons.
- **Animation:** one `.team-media` wrapper and one `.team-name` span per row morph continuously via GSAP `Flip` (`scale: false`, `nested: true`, `props: 'borderRadius,fontSize'`, `650ms` open / `550ms` reverse, `cubic-bezier(0.22, 1, 0.36, 1)`), followed by a `180ms`-delayed `10px` upward bio, pull-quote, tag, and social icon entrance (`50ms` stagger). Interruptible (kill running Flip and retarget).
- **Initial state & interaction:** All rows start collapsed on load on every viewport size, with a muted mono hint (`"Hover or tap a name to meet them"` / `"Tap a name to meet them"`) fading out after first interaction. One open at a time.
- **Desktop (`pointer: fine`) hover + click:** hover opens a row after `120ms` hover-intent (reacting only to real pointer movement > 2px and ignored while Flip is running), click pins it open, leaving the list closes a hover-opened row after `180ms`; while pinned by click, hover switches are ignored until clicked closed. Touch devices tap to toggle; keyboard `Enter`/`Space` toggle and pin (focus alone never opens).
- Accessibility: each row header is a `<button aria-expanded aria-controls>`; focus ring visible; reduced motion = instant swap with no transitions/delays. Portraits live at `public/images/founders/*.webp` (4:5 portrait WebP) with neutral initials disc fallback.

### 4.6 Footer
As in section 3. Ink theme; optional top corners rounded 32px so it rises like a sheet over the paper. Wordmark reveals once with the mask-rise effect. Vermilion dot matches the logo dot exactly.

### 4.7 Contact intent routing
- Any CTA can pass an intent: `#contact?intent=project|academy|other` (store in memory; no storage APIs needed).
- On arrival, preselect "I'm here for" (project → Website or web app; academy → An internship) and set the contact headline sub-line: project "Tell us what you need." / academy "Tell us about yourself and what you want to learn."
- Under the form add "What happens next": 1 We read your message. 2 We reply with questions or a call slot. 3 You get a clear plan and quote, or next steps for the Academy. (No time promises.)

### 4.8 Deck-like navigation
- 2px vermilion progress line at the very top, scaleX with scroll.
- Nav links: Services · Process · Academy · Work · Team, plus the "Let's talk ↗" pill. Active link gets a small vermilion dot.
- Optional section rail (desktop only): 8 tiny dots on the right edge, label on hover, hidden on mobile and with reduced motion.

### 4.9 Motion budget
At most one attention-grabbing motion per viewport. Allowed: hero intro, text effects from TEXT_MOTION, sphere, team Flip, hover tints, progress line. Not allowed: parallax everywhere, looping text, cursor trails, section entrance effects beyond the text effects.

---

## 5. Copy deck (changes)

- Nav: Services · Process · Academy · Work · Team · **Let's talk ↗**
- Hero eyebrow: `Independent technology studio`
- H1: `We build software that *works*, and developers who can.`
- Sub: `Thoughtfully engineered websites, mobile apps and AI for ambitious businesses, and an academy that trains the developers behind them.`
- CTAs: `Let's build together →` · `See what we're building ↗`
- Callouts: `01 / BUILD` · `02 / GROW` · hint `Move to interact`
- Info bar: `Based in Nagpur, India` · `Available for projects` · `Scroll to explore ↓`
- Audience: see 4.2. Belief: see 4.3.
- Academy CTA: `Apply to the Academy →`
- Team intro: `Meet the minds behind SARAS. Builders by passion, mentors by choice.`
- Footer: `Built with purpose.` · `Independent technology studio.` · `Nagpur, India.`
- Meta title: `SARAS Technologies — Independent technology studio in Nagpur`
- Meta description: `SARAS builds websites, mobile apps and AI tools for ambitious businesses, and trains the next generation of developers through a mentor-led academy in Nagpur, India.`

---

## 6. Prompts for Antigravity (run in order, one per session)

Open every session with: *Read AGENTS.md, DESIGN.md, OPTIMIZATION_PASS.md, BRAND_PITCH_PLAN.md, CONTENT.md and STATUS.md. Do not change anything that is not in this task. Do not invent content.*

### Prompt 1 — Hero and nav
```
Implement BRAND_PITCH_PLAN.md sections 3 (Hero), 4.1 and 4.8 (nav + progress line only), using copy from section 5. Put all copy in src/content/site.ts (add site.availability boolean and a hero.headline field so the headline can be swapped in one place).
- Rebuild the hero grid exactly as in 4.1: text columns 1-6, sphere 7-12, eyebrow with vermilion dot, 3-line H1 with the italic serif accent on "works", sub-copy, primary pill CTA + secondary text link.
- Add the two sphere callouts as an absolutely positioned SVG/HTML overlay inside the sphere container (positions in 4.1). They are real links: 01 / BUILD -> #services, 02 / GROW -> #academy. Brighten the label when the pointer is near the callout; fade them in 0.4s after the sphere intro, 0.1s apart. Hide on <= 860px.
- Add the "Move to interact" hint; fade out after the first pointer/touch interaction or after 8s.
- Replace the marquee with the 3-column info bar (4.1). Availability dot comes from site.availability. Remove the marquee code and styles.
- Nav: links Services, Process, Academy, Work, Team; right side "Let's talk ↗" ghost pill linking to #contact?intent=project. Active link gets a vermilion dot via ScrollTrigger. Add the 2px vermilion scroll progress line at the top (transform: scaleX only). Remove "Copy email" from the nav (it stays in Contact).
- Keep the sphere behaviour, performance rules and the mobile stack from OPTIMIZATION_PASS.md. Keep the text effects already implemented (data-fx hooks) on the new headline and eyebrow.
- Test at 360, 768, 1280, 1366x768 and 1920: eyebrow, H1, sub and both CTAs visible without scrolling; no overlap between text and sphere; reduced motion on/off. Update STATUS.md.
```

### Prompt 2 — Pitch flow
```
Implement BRAND_PITCH_PLAN.md sections 2, 4.2, 4.3, 4.4 and 4.7, with copy from section 5 (add to site.ts).
- Add the "Start here" audience split directly after the hero (two rows, no cards).
- Renumber section labels exactly as in the table in section 2 (01 What we build ... 07 Get in touch).
- Add the "Our belief" band between How we work and Academy (ink theme, scroll-reveal text effect, mono vermilion sign-off).
- Academy: add the "What you get" lines, the honest-terms line, the "Apply to the Academy →" CTA and the optional academy.nextIntake line (rendered only if set).
- Contact intent routing: CTAs link to #contact?intent=project|academy; parse it on load and on hashchange, preselect the "I'm here for" custom dropdown, set the sub-line, and add the "What happens next" list under the form. Keep the dropdown accessible. Lenis must still scroll to #contact correctly.
- Section theme rule still applies: every section owns its background and uses theme variables only.
- Do not add other new sections, stats or claims. Update CONTENT.md, DESIGN.md and STATUS.md.
```

### Prompt 3 — Team accordion
```
Implement BRAND_PITCH_PLAN.md section 4.5 (and the flags in section 3 Team). Use GSAP Flip (import from 'gsap/Flip' and register it).
- Move team data into site.ts using the schema in 4.5. Use only the people I confirm; until photos exist, show the initials disc. Do not use stock or generated faces.
- Build the accordion: buttons with aria-expanded/aria-controls, one open at a time, first open by default, config team.expandOn defaulting to 'click'.
- The photo wrapper must be a single element that Flip animates between the collapsed (64px circle) and expanded (rounded rectangle) layouts, animating borderRadius, with scale: false so the image never stretches (object-fit: cover). Rows below slide via nested Flip. Header text cross-fades; details rise in with a 40ms stagger. Duration 0.6s, ease power3.inOut. Interruptible: kill and retarget on rapid clicks.
- Mobile: expanded layout stacks (photo on top). Reduced motion: instant swap.
- Remove the "Interactive layout prototype" caption. Test keyboard (Tab, Enter, Space), rapid toggling, resize while open, and both themes. Update STATUS.md.
```

### Prompt 4 — Footer
```
Implement BRAND_PITCH_PLAN.md sections 3 (Footer) and 4.6.
- Build the footer in the ink theme with: "Built with purpose." mono vermilion label, descriptor, top-right ↗ link to #contact?intent=project (aria-label "Start a project"), hairline, three link columns, the giant SARAS wordmark with the vermilion dot, and the bottom row (© 2026 SARAS Technologies, BACK TO TOP ↑ using Lenis scrollTo top).
- Wordmark: use the headline font at heaviest weight, letter-spacing -0.02em, fitted to the container width with CSS (container query units or clamp) and no clipping at any width; verify R and A never collide. The dot is a separate circle element in --vermilion, same colour as the nav logo dot.
- Social links render only if a real URL is set in site.ts; otherwise omit the item.
- Optional: top corners rounded 32px so the footer rises over the section above. Wordmark reveals once with mask rise (text effects rules).
- Test 360 to 2560 px. Update STATUS.md.
```

### Prompt 5 — Sync and QA
```
Update CONTENT.md, DESIGN.md (hero, footer, team, audience split, belief, nav), SPHERE_SPEC.md (callouts, mobile) and STATUS.md to match what was built. Then run QA_CHECKLIST.md and the acceptance list in BRAND_PITCH_PLAN.md section 7. Report anything unfinished, any claim on the site I have not supplied, and any placeholder still visible.
```

---

## 7. Acceptance checklist
- [ ] A visitor understands in 5 seconds: studio in Nagpur, builds software, trains developers.
- [ ] Both audiences have a visible door above the fold or immediately below it.
- [ ] Every section follows label → headline → intro → content → one CTA.
- [ ] No claim, client, number, date or photo that the owner has not supplied.
- [ ] Hero callouts are working links; info bar replaces the marquee.
- [ ] Team photo transition is one continuous shared element, not a fade between two images.
- [ ] Footer wordmark never clips or collides at any width.
- [ ] Contact preselects the right option from each CTA.
- [ ] Light/dark section boundaries show no invisible text; no italic clipping.
- [ ] Reduced motion works everywhere; build passes; no console errors.

## 8. Open items for the owner
- [ ] Confirm the three co-founders, roles, bios and photos (and permission to publish).
- [ ] Hero headline: recommended version or the mockup version.
- [ ] Real social URLs (LinkedIn, GitHub, Instagram) and a real email.
- [ ] Is "Available for projects" true right now?
- [ ] Academy: intake date and stipend/offer wording (or leave out).
- [ ] Trademark and domain check for "SARAS".
