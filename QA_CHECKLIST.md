# QA_CHECKLIST.md

## Performance
- [ ] Lighthouse mobile: Performance >= 90, Accessibility >= 95, Best Practices >= 95, SEO >= 95
- [ ] LCP < 2.5 s, CLS < 0.05, INP < 200 ms
- [ ] Initial JS (gzipped) kept small; WebGL chunk loads after first paint
- [ ] Fonts preloaded, no layout shift from font swap
- [ ] Sphere: 60 fps desktop, >= 30 fps mid-range Android; render pauses off-screen/hidden tab
- [ ] No memory growth after 5 min of interaction

## Accessibility
- [ ] One `<h1>`, logical heading order, landmarks (`header`, `nav`, `main`, `footer`)
- [ ] All interactive elements keyboard reachable, visible focus ring
- [ ] `prefers-reduced-motion`: no preloader, wipes, parallax or sphere reactions
- [ ] Text contrast AA on ink and paper; vermilion text only at large sizes or on ink
- [ ] Canvas is `aria-hidden`; meaning never conveyed only by the sphere
- [ ] Form: labels, error messages announced (`aria-live`), honeypot hidden from AT
- [ ] Skip link to main content

## Responsive and devices
- [ ] 360, 390, 768, 1024, 1280, 1440, 1920 widths
- [ ] Touch: sphere drag/tap works, page still scrolls
- [ ] Safe-area insets respected on iOS
- [ ] Chrome, Edge, Safari (macOS + iOS), Firefox, Android Chrome

## Functionality
- [ ] Copy email works (with fallback when Clipboard API is unavailable)
- [ ] Anchor links scroll smoothly with Lenis; hash links work on load
- [ ] Form validates, submits, shows success and error states
- [ ] WebGL off / context lost → fallback shows, nothing breaks
- [ ] JS disabled → content still readable

## Content integrity
- [ ] No lorem ipsum, fake clients, fake testimonials or invented metrics
- [ ] "Registered"/LLP claims absent until true
- [ ] All placeholders labelled
- [ ] Certificate disclaimer present (not government-accredited)
- [ ] Contact details real before launch

## SEO
- [ ] Title, description, canonical, OG, Twitter card, theme-color
- [ ] JSON-LD Organization; sitemap.xml; robots.txt
- [ ] OG image renders correctly when shared

## Pre-launch
- [ ] `npm run build` passes with no warnings
- [ ] Env variables set in Vercel
- [ ] Domain, HTTPS, redirects (www → apex or vice versa)
- [ ] Privacy and terms pages reviewed
