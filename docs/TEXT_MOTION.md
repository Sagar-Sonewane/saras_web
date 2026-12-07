# TEXT_MOTION.md — Restrained Text Motion System

All text effects live in `src/components/textMotion.ts`, parameterized by `src/components/motionConfig.ts` (`MOTION_INTENSITY = 1`), and bound declaratively via `data-fx` attributes assigned by section/component modules using copy lookups from `src/content/site.ts`. Section modules contain no text-animation code.

## Rules
- Single `gsap.ticker` driver (`ScrollTrigger` + `GSAP`); waits for `document.fonts.ready` before splitting/measuring; debounces width-only resize handling (`200 ms`).
- **Play-once guarantee:** every scroll/entrance effect plays at most once per element (`ScrollTrigger` `start: 'top 85%'`, `once: true`) tracked via a per-element `played` guard (`WeakSet` + `data-fx-played`). Elements already above the viewport (`rect.bottom <= 0`) on reload, hashchange, or nav-anchor skip resolve to their final readable state immediately without animating. Only Copy-email `rollSwap` repeats on click.
- Animates **only** `transform`, `opacity`, and `stroke-dashoffset` (no `color` or `background-color` tweens).
- Reverts temporary split spans, removes inline styles and `will-change`, sets mask wrappers to `overflow: visible`, and keeps clean semantic text for screen readers.
- Respects `prefers-reduced-motion: reduce` by rendering final readable states immediately with zero motion.
- Caps concurrent active transient effects per viewport to at most 2.

## `data-fx` Hooks

| Hook (`data-fx`) | Function | Where used | Trigger & timings |
|---|---|---|---|
| `mask` | `maskRise` | Hero `<h1>`; Section `<h2>`s; Footer `SARAS` wordmark | Word split (`translateY(105%) rotate(4deg)`, `origin 0 100%` -> `0`). `0.7 s`, `expo.out`, `0.06 s` word stagger (`0.1 s` before italic accent; italic `"works"` last on Hero). Hero at `0.10 s`; sections & Footer at `ScrollTrigger` `top 85%`, `once: true`. |
| `scramble` | `scramble` | Hero eyebrow; Mono section labels (except `"11 domains"`) | `01/_-<>` glyphs left-to-right every `18 ms`, swapping every `45 ms` (`opacity: 0.5`), locking real chars every `30 ms` from `250 ms` (`opacity: 1`, `<= 0.9 s` total). Hero at `0.00 s`; sections at `top 85%`, `once: true`. |
| `reveal` | `scrollReveal` | Our belief statement (`.belief-statement`); Academy intro paragraph (`.academy-intro`) | One-time timed word reveal: words animate `opacity: 0.18 -> 1` with `40 ms` word stagger, `0.9 s` per word, `expo.out`. Triggers once at `top 85%` (`once: true`) and reverts `SplitText` cleanly on completion. |
| `type` | `typewriter` | Academy code-review comment body | Starts once when `.academy-review` >= 60% visible. `34 ms/char` (`+120 ms` after `.` / `,`), `translateY(6px)` + opacity `0 -> 1` over `110 ms`. `2 px` vermilion caret blinks `260 ms` on/off for `1.5 s`, then fades. `"MENTOR REVIEW"` label stays static. |
| `odo` | `odometer` | `"11"` inside `"11 domains"` label (`domains` stays plain text) | Digit columns roll `0 -> digit`, `700 ms`, `expo.out`; right digit `+70 ms` delay and 1 extra `0-9` turn, vertical edge mask. `ScrollTrigger` `top 85%`, `once: true`. |
| `squiggle` | `squiggle` | Contact `<h2>` accent (`"Say hi."`) | Vermilion SVG sine wave (`stroke 0.045em`, `amp 0.06em`, `wavelength 0.9em`, round caps) below `'y'` descender. Draws `stroke-dashoffset` in `600 ms`, `power2.inOut`, `0.1 s` after headline finishes. |
| `roll` | `rollSwap` | Nav, mobile drawer, and Contact `"Copy email"` buttons | On click/copy (`saras:copied`): rolls up out of mask while `"Copied"` rolls in (`300 ms`, `power2.inOut`); rolls back after `1800 ms`. Reserves longer width via `min-width`; preserves clipboard fallback and `aria-live` (`"Email copied"`). |

## Hero Intro Sequence (`t = 0` at preloader exit)
1. `0.00 s`: Eyebrow `scramble`
2. `0.10 s`: `<h1>` `maskRise` by word (`italicLast`)
3. `0.80 s`: Sub-copy fades up (`opacity 0 -> 1`, `y 14px -> 0`, `0.6 s`, `expo.out`)
4. `0.95 s`: Both CTA buttons fade up (`0.6 s`, `expo.out`, `0.08 s` stagger)
5. Sphere intro remains independent; Nav does not re-animate.
