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
- H2: **Two ways *in*.**
- Left panel (`#contact?intent=project`): `FOR BUSINESSES` · **Need something built?** · `A website, app or AI tool: scoped clearly, built carefully, supported after launch.` · `Websites and web apps` / `Mobile and desktop apps` / `AI and automation` · `Start a project →` · `Tell us what you need. We reply with questions or a call slot.`
- Right panel (`#contact?intent=academy`): `FOR LEARNERS` · **Want to learn on real projects?** · `Join the SARAS Academy: a mentor, weekly reviews and supervised work on real software.` · `11 domains to choose from` / `Weekly code reviews` / `Certificate with QR verification (coming soon)` · `Apply to the Academy →` · `Structured learning. Terms are shared upfront.`
- Centred link (`#contact?intent=other`): `Not sure yet? Say hi →`

## 1 · Services — `01 / What we build`
H2: **Three things, done *properly*.**
1. **Web** — Websites and web apps that load fast and turn visitors into customers. Tags: Business sites · E-commerce · Full-stack. Panel tabs (`src/data/projects.ts`):
   - `Verbal ability practice portal` (`Built by Sagar Sonewane`, note: *"Independent student project, not affiliated with Capgemini."*, facts: `65 reading sentences` · `22 listening clips` · `14 writing passages`, Live + GitHub links).
   - `StudySync` (`Built by Sagar Sonewane`, React · Node.js · WebSocket · Yjs · LiveKit · Supabase, Live + GitHub links).
2. **Mobile & desktop apps** — Android, iOS and cross-platform apps shaped around how people really use their phones. Tags: Android · iOS · Flutter. Panel (`src/data/projects.ts`):
   - `LocalShare` (`Built by Ayush Sonewane, co-founder`, verified badge: `1,000+ downloads on the Microsoft Store` `as of Dec 2026`, `Available for Android, Windows and macOS`, `Website ↗` + `Microsoft Store ↗` links).
3. **AI & automation** — Assistants and workflows that take repetitive work off your plate. Tags: Chatbots · GenAI · Workflows. Panel (`src/data/projects.ts`):
   - `Transcribe Studio` (`Built by Sagar Sonewane`, Python · Faster-Whisper · PyTorch · Gradio, GitHub link).

Also available: UI/UX design, cloud deployment, backend and API work, custom business software, ongoing maintenance.

## 2 · Process — `02 / How we work`
H2: **From first call to *launch*.**
Interactive 5-step Process Explorer (`src/components/processExplorer.ts`):
- **01 Listen** — *We learn your goals, budget and deadline before touching code.* · Receives: `A one-page brief we both sign off.`
- **02 Plan** — *Clear scope, stack, timeline and a quotation you can trust.* · Receives: `Scope, stack, milestones and a clear quotation.`
- **03 Build** — *Regular updates and code reviews, not radio silence.* · Receives: `Working builds to try, not just status reports.`
- **04 Test** — *Function, speed, usability and security, checked before you see it.* · Receives: `A test summary before launch.`
- **05 Ship** — *Deployment, documentation and support after launch.* · Receives: `The live product, documentation and a handover.`
Each panel pairs `YOU RECEIVE`, `WE DO`, and `YOU DO` with an HTML/CSS `"Illustration · sample data"` preview.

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
Intro: Our first client case studies will appear here. Until then, see what our founders have built. · Link: `See founder projects ↑` (`#services`)
Rows (3 slots in `src/content/site.ts`, labelled `Placeholder`, status `Coming soon`):
1. `Client project 01 · placeholder` — Reserved for our first client case study.
2. `Client project 02 · placeholder` — Reserved for our first client case study.
3. `Client project 03 · placeholder` — Reserved for our first client case study.

## 6 · Team — `06 / The team`
H2: **Developers first. *Mentors* always.**
Intro: Meet the minds behind SARAS. United by curiosity, driven by purpose, and committed to building technology that matters.
Directory (`src/data/founders.ts`, all rows start collapsed with `Hover or tap a name to meet them` / `Tap a name to meet them` hint):
- **Sagar Sonewane** — `Founder & CEO` · Short intro: `Builds full-stack and real-time products.` · Personal headline: *Building technology with purpose.* · Concise single-paragraph bio, 4 curated expertise tags (`Full-stack engineering`, `Real-time apps`, `AI agent security`, `Product development`; full `expertise`, `technologies`, and `professionalHighlights` kept in `src/data/founders.ts`), pull-quote statement (`“Great technology isn’t just about writing better code. It’s about solving meaningful problems and creating opportunities for others to grow.”`), WebP portrait (`public/images/founders/sagar-sonewane.webp`), and verified links (`linkedin`, `github`, `portfolio`, `email`).
- **Ayush Sonewane** — `Co-founder` (`Engineering`) · Short intro: `Builds cross-platform apps with Flutter.` · Personal headline: *Building apps that just work.* · Single-paragraph bio, 4 expertise tags (`Flutter & Dart`, `Cross-platform apps`, `Networking`, `Microsoft Store publishing`; full `technologies` & `professionalHighlights` kept in `src/data/founders.ts`), no pull-quote yet (text spans columns 5–12 cleanly; TODO: own words), WebP portrait (`public/images/founders/ayush-sonewane.webp`), and verified links (`linkedin`, `github`, `website`; TODO: company email).
- **Founder 3 (`Placeholder`)** — retained cleanly as a labelled placeholder (`P3`) until the owner confirms whether there is a third co-founder.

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
