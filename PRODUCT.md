# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Hiring managers, technical recruiters, and engineering leads:** Evaluating Juvan Emanuel Paulo for entry-level full-time roles in DevOps, Cloud Engineering, and Backend Development.
- **Freelance and project clients:** Reviewing past systems, infrastructure work, and technical capabilities to scope or discuss engineering engagements.

## Product Purpose

`JUVAN.TECH` is Juvan Emanuel Paulo's personal engineering portfolio, built as a single-page web application that showcases cloud infrastructure, CI/CD delivery automation, backend engineering, and connected hardware/software projects. It lets visitors inspect verified projects (repositories, live demos, and screenshots), review work experience, technical skills, education, and certifications, view or download the PDF resume, and send direct inquiries through `/api/contact`.

## Positioning

The portfolio itself functions as a live Infrastructure-as-Code and delivery artifact: a Turborepo monorepo whose frontend statically exports from Next.js (`apps/web/out`), provisions Azure resources via Bicep (`infra/main.bicep`), deploys through GitHub Actions to Azure Static Web Apps, and pairs with a serverless Azure Functions contact endpoint (`apps/api/src/functions/contact.js`) backed by Resend.

## Operating Context

- Single-page scrollable web application (`#home`, `#projects`, `#about`, `#contact`) with scroll-spy navigation and URL hash synchronization, statically exported (`output: "export"`) to Azure Static Web Apps.
- Interactive flows include an inline desktop PDF resume viewer modal (with open/download fallback on mobile), a project screenshot gallery viewer, light/dark theme switching, and a contact form submitting `name`, `email`, `subject`, and `message` to `/api/contact`.
- Local frontend development runs on `http://localhost:3001` (`pnpm --filter web dev` / `pnpm dev`).

## Capabilities and Constraints

- **Static Export & Serverless Backend:** `apps/web` uses Next.js `output: "export"` with `images: { unoptimized: true }`; `apps/api` runs Node.js Azure Functions v4 with Resend email delivery (`noreply@contact.juvan.tech` to `juvanpaulo1@gmail.com`).
- **Single-Page Architecture:** Consolidated single-page scrollable layout per `docs/superpowers/specs/2026-11-29-single-page-conversion-design.md` (multi-route subpages are retired).
- **Dual Theme Support:** Must support both dark and light themes cleanly across reload and SSR without hiding initial content (`visibility: hidden` lockout must be avoided).
- **Revamp Constraints (confirmed from `REVAMP_PLAN.md`):**
  - Use `shadcn/ui` (`base-lyra` / `@base-ui/react`) components and `@phosphor-icons/react` icons rather than Material Symbols or `lucide-react`.
  - Remove duplicated project/bio sections, placeholder copy (such as `"Upcoming Role / STARTING 2027"`), dead `href="#"` links, external `via.placeholder.com` URLs, and unverified metrics (such as `"UPTIME: 99.999%"`).
  - Optimize oversized local portrait images (`apps/web/public/assets/image.jpg` and `image-light.jpg`) before shipping.
- **Explicitly Open Items (pending from user):**
  - `MaaS (Math-as-a-Service)` GitHub repository link is currently missing (`#` placeholder in code) and will be supplied later.
  - `AI Code Reviewer` screenshots currently reference `via.placeholder.com` and will be replaced with real screenshots supplied later.

## Brand Commitments

- **Identity & Contact:** `JUVAN.TECH` — Juvan Emanuel Paulo (`juvanpaulo1@gmail.com`, Caloocan City, PH // Remote; GitHub `https://github.com/naori11`, LinkedIn `https://www.linkedin.com/in/juvan-emanuel-paulo/`).
- **Voice:** Direct, credible, engineering-grounded tone suited for hiring teams and project clients; no sarcastic filler, unfinished placeholder notes, or fabricated operational claims.
- **Binding Visual Constraints:** Preserve the purple/violet hue family (`#cfbdff` dark / `#5c34b0` light), deep navy dark ground (`#0b1326`), and architectural paper/cool-slate light surfaces (`#f9fafb` / `#edf0f6`), keeping surfaces neutral and accent use restrained.

## Evidence on Hand

- **Resume & Portraits:**
  - `apps/web/public/assets/resume.pdf`
  - `apps/web/public/assets/image.jpg` and `apps/web/public/assets/image-light.jpg` (portraits of Juvan Emanuel Paulo; require resizing/compression)
- **Featured & Portfolio Projects (all 5 retained):**
  1. **JUVAN.TECH / Cloud Portfolio IaC:** Repository `https://github.com/naori11/personal-portfolio`, live site `https://www.juvan.tech`, screenshots in `apps/web/public/assets/projects/juvan.tech/`.
  2. **KidSync: Smart RFID Security:** Repository `https://github.com/naori11/KidSync`, live demo `https://ksync.netlify.app/`, 10 screenshots in `apps/web/public/assets/projects/kidsync/`.
  3. **Coffeetory POS:** Repository `https://github.com/naori11/Coffeetory`, 16 screenshots in `apps/web/public/assets/projects/coffeetory/`.
  4. **MaaS (Math-as-a-Service):** 5 screenshots in `apps/web/public/assets/projects/maas/`; repository link missing (pending user input).
  5. **AI Code Reviewer:** Repository `https://github.com/naori11/code-reviewer`; real screenshots pending user input (do not retain `via.placeholder.com` URLs).
- **Experience, Education & Certifications (verified in `apps/web/app/components/sections/AboutSection.tsx`):**
  - **GenWatt Energy Solutions:** Backend Developer Intern (Jan 2026 - May 2026) and Backend Developer (Apprenticeship) (Jun 2026 - Aug 2026) — EV charger booking backend, PayMongo API integration, SteVe OCPP endpoints, Azure-to-GCP migration, firewall/reverse proxy hardening, GitHub Actions CI/CD.
  - **Education:** B.S. in Information Technology (Mobile & Internet Technologies), National University - Fairview (Graduated Aug 2026), Magna Cum Laude, SM Foundation Scholar, Consistent Dean's Lister (2022 - 2026).
  - **Certifications:** Microsoft Certified: Azure Fundamentals (AZ-900), Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate, Oracle Cloud Infrastructure 2025 Certified Foundations Associate (credential verification URLs in `AboutSection.tsx`).
- **Confirmed Absences:** No client testimonials, rate cards/pricing tiers, press quotes, or real uptime SLA metrics exist on hand; future work must not fabricate them.

## Product Principles

- **Working proof over claims:** Treat the portfolio's monorepo, Bicep templates, GitHub Actions workflow, and serverless contact endpoint as concrete demonstrations of engineering skill.
- **Credible and complete:** Keep every link, project entry, credential, and asset verified, removing dead links and placeholder copy.
- **Non-redundant flow:** Present selected work, detailed projects, background, and contact flow cleanly without repeating identical project summaries or portraits.
- **Accessible across modes:** Deliver full keyboard operability, contrast compliance, reduced-motion respect, and mobile ergonomics in both light and dark themes.

## Accessibility & Inclusion

- **WCAG AA baseline (`REVAMP_PLAN.md`):** Maintain >= 4.5:1 text, placeholder, and control contrast in both dark and light modes; enforce a single `<main>` landmark, single `<h1>` heading hierarchy with no skipped heading levels, `aria-hidden="true"` on decorative icons, explicit `aria-label` on icon-only controls, `<label htmlFor>` bindings and `aria-live` status updates on the contact form, accessible dialog semantics (Escape, focus trap, focus restoration), >= 44x44px mobile interactive targets, and `prefers-reduced-motion` support across CSS transitions and canvas animations.
