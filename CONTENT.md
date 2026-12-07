# CONTENT.md — Copy deck

All text lives in `src/content/site.ts`. Items marked **TODO** need real information from the founders. Never invent facts.

## Global
- **Company:** SARAS Technologies
- **Tagline:** Engineering Ideas. Empowering Businesses.
- **Location:** Nagpur, Maharashtra, India
- **Email:** TODO (`hello@…`) — placeholder until the domain exists
- **Phone / WhatsApp:** TODO
- **Social:** TODO (LinkedIn, GitHub, Instagram)
- **Do not say:** "registered", "LLP registered", "trusted by", "award-winning", client names, fake numbers.

## Nav
SARAS · Services · Process · Academy · Work · Team · [`Let’s talk ↗` → `#contact?intent=project`]

## 0 · Hero
- Eyebrow: `Independent technology studio`
- H1: **We build software that *works*, and developers who can.**
- Sub: Thoughtfully engineered websites, mobile apps and AI for ambitious businesses, and an academy that trains the developers behind them.
- Buttons: `Let’s build together →` (to `#contact?intent=project`) · `See what we’re building ↗` (to `#work`)
- Sphere callouts (desktop `> 860px`): `01 / BUILD` (to `#services`) · `02 / GROW` (to `#academy`)
- Cursor hint (once): `Move to interact`
- Info bar (3 columns): `Based in Nagpur, India` · Availability dot (`site.availability`: `Available for projects` / `Currently booked`) · `Scroll to explore ↓`

## Start here · Audience split
- Label: `Start here`
- Row 1 (`#contact?intent=project`): **For businesses** — Need a website, app or AI tool? We scope it, build it and support it. · `Start a project →`
- Row 2 (`#contact?intent=academy`): **For learners** — Want real project experience with a mentor beside you? · `Apply to the Academy →`

## 1 · Services — `01 / What we build`
H2: **Three things, done *properly*.**
1. **Web** — Websites and web apps that load fast and turn visitors into customers. Tags: Business sites · E-commerce · Full-stack. Demo: typing browser.
2. **Mobile** — Android, iOS and cross-platform apps shaped around how people really use their phones. Tags: Android · iOS · Flutter. Demo: phone screen.
3. **AI & automation** — Assistants and workflows that take repetitive work off your plate. Tags: Chatbots · GenAI · Workflows. Demo: chat bubbles.

Also available: UI/UX design, cloud deployment, backend and API work, custom business software, ongoing maintenance.

## 2 · Process — `02 / How we work`
H2: **From first call to *launch*.**
- **Listen** — We learn your goals, budget and deadline before touching code.
- **Plan** — Clear scope, stack, timeline and a quotation you can trust.
- **Build** — Regular updates and code reviews, not radio silence.
- **Test** — Function, speed, usability and security, checked before you see it.
- **Ship** — Deployment, documentation and support after launch.
Demo: release checklist (checks tick on scroll). Label: `Sample project · demo data`.

## 3 · Our belief — `03 / Our belief`
Statement: We believe good software and good developers are built the same way: on real work, with honest feedback.
Sign-off: Built with purpose.

## 4 · Academy — `04 / SARAS Academy`
H2: **Learn by *shipping*.**
Paragraph: Our internships are practical, not theoretical. Every intern gets a dedicated mentor, weekly check-ins, code reviews and supervised work on real projects, and finishes with a certificate you can verify.
Domains (11): Frontend · Backend · Full Stack · Android · Flutter · Python · Java · AI & GenAI · UI/UX · Testing & QA · Cloud & DevOps
Program (10 steps): Apply → Screening → Assessment → Offer → Orientation → Mentor assigned → Tasks → Weekly reviews → Final assessment → Certificate
Certificate card: Name · Domain · Duration · ID · QR · `Verification — coming soon`
Note: certificates are internship-completion certificates, **not** government-accredited qualifications.
What you get:
- Real projects, supervised
- A dedicated mentor and weekly reviews
- A certificate with a QR you can verify (verification coming soon)
Honest terms: Internships are structured learning. Any stipend or offer depends on the programme and the project, and we say so upfront.
Optional intake (`academy.nextIntake`, shown only when set): `Next intake: …`
CTA: `Apply to the Academy →` (to `#contact?intent=academy`)
Demo: mentor code-review comment on a small diff (sample code, labelled `Sample`).

## 5 · Work — `05 / In the lab`
H2: **What we’re *making*.**
Intro: Concept builds while our first client projects get underway.
Rows (all labelled `Concept`, "Case study — coming soon"):
1. Local business site — fast, mobile-first, with an enquiry flow.
2. Quotes dashboard — enquiries, quotations and project status in one place.
3. AI support assistant — answers customer questions from your own content.

## 6 · Team — `06 / The team`
H2: **Developers first. *Mentors* always.**
Intro: Meet the minds behind SARAS. United by curiosity, driven by purpose, and committed to building technology that matters.
Directory (`src/data/founders.ts`, all rows start collapsed with `Hover or tap a name to meet them` / `Tap a name to meet them` hint):
- **Sagar Sonewane** — `Founder & CEO` · Short intro: `Building technology, empowering talent and driving innovation.` · Personal headline: *Driven by curiosity. Built on vision.* · Real bio, selected expertise tags, statement (`"Great software doesn't happen by accident—and neither do great developers."`), WebP portrait (`public/images/founders/sagar-sonewane.webp`), and verified links (`linkedin`, `github`, `portfolio`, `email`).
- **Founders 2 & 3 (`Placeholder`)** — retained cleanly as labelled placeholders (`P2`, `P3`) until owner confirms co-founder profiles and portraits.

## 7 · Contact — `07 / Get in touch`
H2: **Got an idea? *Say hi.***
Sub (default): Tell us what you need, or that you want to learn with us. Either way, we’ll reply.
Sub (`?intent=project`): Tell us what you need.
Sub (`?intent=academy`): Tell us about yourself and what you want to learn.
Form: Name · Email · I’m here for (Website or web app / Mobile app / AI or automation / An internship / Something else) · Message · `Send message →`
What happens next:
1. We read your message.
2. We reply with questions or a call slot.
3. You get a clear plan and quote, or next steps for the Academy.
Success: Thank you. We’ve got your message and will reply soon.
Error: Something went wrong. Please email us directly.
Privacy note: We only use your details to reply to you.

## Footer
- Label: `Built with purpose.`
- Descriptor: `Independent technology studio.` · `Nagpur, India.`
- Top-right arrow CTA: `Start a project` (`#contact?intent=project`)
- Columns:
  - Studio: Services (`#services`) · Work (`#work`) · Academy (`#academy`) · Team (`#team`)
  - Connect: LinkedIn · GitHub · Instagram (omitted from DOM unless a real URL is set in `site.ts`; currently TODO)
  - More: Privacy (`/privacy.html`) · Terms (`/terms.html`) · Contact (`/index.html#contact` / `#contact`)
- Giant wordmark: `SARAS` + vermilion dot (`data-fx="mask"`, reveals once on scroll)
- Bottom row: `© 2026 SARAS Technologies` · `Back to top ↑`

## Meta
- Title: `SARAS Technologies — Independent technology studio in Nagpur`
- Description: `SARAS builds websites, mobile apps and AI tools for ambitious businesses, and trains the next generation of developers through a mentor-led academy in Nagpur, India.`
- OG image: `public/og.jpg` (`1200×630`, ink background, sphere still, wordmark).

## Tone
First-person plural, plain words, specific, slightly witty, never buzzwordy. Sentence case. Short sentences. Full stops on headlines.
