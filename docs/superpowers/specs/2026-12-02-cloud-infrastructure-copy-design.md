# JUVAN.TECH Cloud & Infrastructure Copy Rewrite Design Spec

> **Status:** Pending user approval before invoking `writing-plans`.
> **Scope:** Rewrite portfolio text content and reorder technology stack badges across `apps/web` to position Juvan Emanuel Paulo primarily as a **Cloud & Infrastructure Engineer**, with **DevOps** and **Backend Development** as secondary capabilities. Zero layout, styling, component, or visual redesign changes.

---

## 1. Strategic Positioning & Constraints

| Decision Area | Target State | Source Basis |
| --- | --- | --- |
| **Primary Role Title** | `Cloud & Infrastructure Engineer` across page `<title>`, Hero eyebrow, and Footer branding. | User selected Approach A for role positioning |
| **Skill Hierarchy** | **Primary:** Cloud & Infrastructure (Azure, GCP, IaC, compute hardening, networking). **Secondary:** DevOps (CI/CD, Docker, Kubernetes, observability) & Backend Development (APIs, databases, connected IoT systems). | User prompt |
| **Tech Stack Precedence** | Keep **all existing tech stack tags** in every component and tab; reorder arrays so Cloud/Infrastructure & DevOps tags lead ahead of backend/frontend frameworks and languages. | User prompt |
| **Voice & Tone** | Preserve Juvan's light, conversational personality in the biography and project descriptions (e.g., `(this website literally)`, `(pure vanilla PHP yes) ... probably (???)`), while shifting technical emphasis toward Cloud & Infrastructure. | User selected Option C |
| **Timeline & Bio Consistency** | Keep the `Upcoming Role` (`STARTING 2027` / `I AM EMPLOYED NEXT YEAR` / `Details soon!`) timeline entry verbatim, and update the About biography so it invites technical connections/collaborations rather than contradicting the 2027 entry by claiming to seek entry-level jobs. | User selected Option B + explicit instruction to keep `Upcoming Role` text |
| **Past Job Titles** | Preserve official past role titles verbatim (`Backend Developer (Apprenticeship)`, `Backend Developer Intern`, `Lead Student Developer - Capstone (PBL2)`, `Student Web Developer - Client Systems (PBL1)`), while leading the apprenticeship description with the Azure-to-GCP cloud infrastructure migration. | User confirmed keeping official titles intact |
| **No Redesign** | Do not alter layout, spacing, typography scales, color tokens, card structure, card ordering, or interactive behavior. Hero `<h1>` must continue to wrap cleanly as 2 lines. | User prompt |

---

## 2. File-by-File Copy & Tag Ordering Specification

### 2.1 Page Metadata (`apps/web/app/layout.tsx`)
- **`metadata.title`:** `"JUVAN.TECH | Cloud & Infrastructure Engineer"`
- **`metadata.description`:** `"Cloud & Infrastructure Engineer focused on cloud environments, Infrastructure as Code, CI/CD automation, and supporting backend systems."`

### 2.2 Footer (`apps/web/components/Footer.tsx`)
- **Branding subtitle:** `DevOps & Cloud Engineer` -> `Cloud & Infrastructure Engineer` (rendering `JUVAN.TECH // Cloud & Infrastructure Engineer`).

### 2.3 Hero (`apps/web/app/components/home/HeroIntro.tsx`, `TerminalPreview.tsx`, `home-content.ts`)
- **Eyebrow (`HeroIntro.tsx`):** `"Cloud & Infrastructure Engineer"`
- **Headline (`<h1>`, `HeroIntro.tsx`):**
  - Line 1: `"Cloud infrastructure."`
  - Line 2 (`<span className="block text-primary">`): `"Reliable delivery."`
- **Body paragraph (`HeroIntro.tsx`):**
  - `"I design and manage cloud environments, Infrastructure as Code, and the automated pipelines that move systems into production. Alongside infrastructure work, I support delivery with DevOps tooling, backend APIs, and connected systems."`
- **Hero Tech Stack (`heroStack` in `home-content.ts`):**
  - Reorder existing 5 tags (Cloud/IaC/Containers first):
    `["Azure", "Terraform", "Docker", "TypeScript", "Node.js"]`
- **`TerminalPreview.tsx`:**
  - Unchanged (`$ terraform plan`, `Plan: 12 to add, 0 to change, 0 to destroy.`, `Infrastructure synced successfully.`).

### 2.4 Featured Data & Capabilities (`apps/web/app/components/home/home-content.ts`, `Capabilities.tsx`)
- **`featuredProject` (`home-content.ts`):**
  - `eyebrow`: `"Selected infrastructure project"` *(unchanged)*
  - `title`: `"Cloud Portfolio IaC"` *(unchanged)*
  - `summary`: `"An Azure-hosted static web platform provisioned with Bicep Infrastructure as Code and automated GitHub Actions delivery on a Next.js monorepo."`
  - `contribution`: `"Defined the Azure Static Web Apps resource in Bicep, wired GitHub Actions to build and deploy the web application, and organized the codebase as a Turborepo workspace."`
  - `technologies` *(existing 5 tags reordered)*:
    `["Azure Bicep", "Azure Static Web Apps", "GitHub Actions", "Turborepo", "Next.js"]`
  - `pipeline` *(unchanged)*: `"Push to main"`, `"Build static export"`, `"Deploy artifact"`.
- **`supportingProjects` (`home-content.ts`):**
  - `KidSync: Smart RFID Security`:
    - `category`: `"Connected cloud system"`
    - `summary`: `"An RFID verification system backed by Supabase cloud services, connecting ESP32 and RC522 hardware with a Flutter client."`
  - `Coffeetory POS`:
    - `category`: `"Server-hosted application"`
    - `summary`: `"A PHP and MySQL inventory and POS system deployed on local LAMP server infrastructure for small-retail operations."`
- **`Capabilities.tsx` heading:** Keep `"What I build and how it connects."`
- **`capabilities` (`home-content.ts`):**
  1. `01` — **`"Cloud & infrastructure"`**
     - `description`: `"Provision and harden cloud environments, virtual networks, and Infrastructure as Code for repeatable, resilient deployments."`
     - `evidence`: `"This portfolio provisions Azure Static Web Apps via Bicep alongside production Azure-to-GCP cloud migrations."`
  2. `02` — **`"DevOps & delivery automation"`**
     - `description`: `"Automate containerized builds, CI/CD pipelines, and observability stacks so releases move predictably from commit to production."`
     - `evidence`: `"GitHub Actions, Docker, Terraform, Kubernetes, Prometheus, and Grafana workflows across portfolio and sandbox projects."`
  3. `03` — **`"Backend & connected systems"`**
     - `description`: `"Build supporting APIs, relational data layers, and hardware integrations structured to run reliably on cloud platforms."`
     - `evidence`: `"KidSync pairs ESP32 hardware with Supabase cloud services, while Coffeetory runs inventory and sales on PHP and MySQL."`

### 2.5 Projects Section (`apps/web/app/components/sections/ProjectsSection.tsx`)
- **Header subtitle:**
  - `"From cloud infrastructure and automated deployment pipelines to backend and IoT systems. Real projects solving real problems."`
- **Flagship — `Cloud Portfolio IaC - JUVAN.TECH`:**
  - `description`: `"My personal portfolio website (this website literally), hosted on Azure with Bicep Infrastructure as Code and automated CI/CD on a Next.js monorepo. It serves as a live demo of cloud provisioning and continuous delivery workflows."`
  - `tech` *(all 5 tags preserved, cloud/CI/CD first)*:
    `["AZURE", "GITHUB ACTIONS", "TURBOREPO", "NEXT.JS", "TAILWIND CSS"]`
- **Supporting Grid (`supportingGridProjects`, same 4 cards in same order):**
  1. **`MaaS (Math-as-a-Service)`:**
     - `description`: `"A personal SaaS sandbox I built to practice cloud infrastructure, container orchestration, and observability alongside backend system design. Definitely not intended for commercial use, but structured for dedicated cloud deployment with Terraform, Kubernetes, Prometheus, and Grafana."`
     - `tech` *(all 10 tags preserved, cloud/infra/observability first)*:
       `["AZURE", "TERRAFORM", "KUBERNETES", "DOCKER", "PROMETHEUS", "GRAFANA", "FASTAPI", "POSTGRESQL", "NEXT.JS", "TAILWIND CSS"]`
  2. **`KidSync: Smart RFID Security`:**
     - `description`: `"A student pickup and drop-off verification system backed by Supabase cloud services, attendance monitoring, SMS notifications, and an IoT-based Physical Turnstile gate. Connects ESP32 microcontrollers and RC522 scanners to a Flutter/Supabase backend."`
     - `tech` *(all 4 tags preserved, cloud backend first)*:
       `["SUPABASE", "PYTHON", "FLUTTER", "ESP32"]`
  3. **`Coffeetory POS`:**
     - `description`: `"A point-of-sales and inventory management system built using LAMP stack (pure vanilla PHP yes) and deployed on local server infrastructure. Also the first system that I developed for a client-based academic thesis project—will be containerized and modernized in the near future probably (???)."`
     - `tech` *(all 3 tags preserved)*:
       `["PHP", "MYSQL", "JAVASCRIPT"]`
  4. **`AI Code Reviewer`:**
     - `description`: `"Dockerized CLI and FastAPI assistant utilizing Google Gemini API and GitHub Webhooks to provide real-time pull request feedback with containerized deployment."`
     - `tech` *(all 5 tags preserved, container/platform first)*:
       `["DOCKER", "GITHUB API", "FASTAPI", "GEMINI API", "PYTHON"]`

### 2.6 About Section (`apps/web/app/components/sections/AboutSection.tsx` & `apps/web/lib/tech-badges.ts`)
- **Heading:** Keep `"BUILDING INFRASTRUCTURE THAT WORKS."`
- **Biography paragraphs (`AboutSection.tsx`):**
  - Paragraph 1: `"I recently graduated Magna Cum Laude from National University - Fairview with a degree in BSIT-MI, based in Caloocan City, Philippines. As a kid, I had a habit of taking apart household electronics to see how they work, though I didn't exactly repair any of it. Luckily, taking apart cloud infrastructure and software systems is way easier to repair, which led me to focus on cloud engineering, supported by DevOps and backend development."`
  - Paragraph 2: `"My main focus is building cloud environments that are fast, reliable, and secure. Alongside my upcoming 2027 role, I'm always glad to connect with teams and engineers building scalable infrastructure—or anyone who enjoys figuring out how complex systems fit together!"`
- **Experience entries (`experienceEntries` in `AboutSection.tsx`):**
  - `upcoming-2027`: **Unchanged verbatim** (`"Upcoming Role"`, `"STARTING 2027"`, `"I AM EMPLOYED NEXT YEAR"`, `"Details soon!"`).
  - `genwatt-apprenticeship`: Keep `role: "Backend Developer (Apprenticeship)"`, `period: "JUN 2026 - AUG 2026"`, `organization: "GENWATT ENERGY SOLUTIONS"`. Update `description`:
    `"Led the cloud migration of OCPP API services and compute instances from Azure to GCP. Hardened GCP Compute instances with strict firewall rules and reverse proxies, while automating staging and production deployments via GitHub Actions CI/CD pipelines."`
  - `genwatt-intern`, `nu-pbl2`, `nu-pbl1`: **Unchanged.**
- **Technical Skills (`skillCategories` in `apps/web/lib/tech-badges.ts`):**
  - Keep all 4 category tabs (`cloud-devops`, `backend-data`, `languages-frameworks`, `hardware-iot`) and every existing skill item.
  - Reorder `cloud-devops` (`"Cloud & DevOps"`, the default active tab) so cloud platforms and IaC appear first:
    `["AZURE", "GOOGLE CLOUD", "TERRAFORM", "DOCKER", "GITHUB ACTIONS", "LINUX", "NETWORKING"]`

### 2.7 Contact Section (`apps/web/app/components/sections/ContactSection.tsx`)
- **Header subtitle:** `"Want to talk cloud infrastructure, collaborate on a project, or just talk tech? Send me a message."`
- **Subject placeholder:** `"Cloud / Infrastructure Inquiry"`
- **Message placeholder:** `"Share project scope, infrastructure topics, or collaboration details…"`

---

## 3. Test & Verification Impact

Existing Vitest suites assert several replaced strings and array orders and must be updated to match the new copy:
1. `apps/web/app/components/home/home-content.test.ts` — update expected `featuredProject.technologies` and `heroStack` order.
2. `apps/web/app/components/home/HeroIntro.test.tsx` — update expected eyebrow (`"Cloud & Infrastructure Engineer"`) and `<h1>` text (`"Cloud infrastructure. Reliable delivery."`).
3. `apps/web/components/Footer.test.tsx` — update expected title match (`/Cloud & Infrastructure Engineer/`).
4. `apps/web/app/components/sections/AboutSection.test.tsx` — confirm `Upcoming Role` verbatim assertions still pass; add or keep checks on updated Cloud-first `Cloud & DevOps` tab order if desired.
5. `apps/web/app/components/sections/ProjectsSection.test.tsx` — confirm all project headings and `>= 27` `TechBadge` icons remain passing.

Verification after implementation:
- Run `pnpm check` (`check-types`, `lint`, `format:check`, `test`) and `pnpm build` in `C:\Projects\personal-portfolio`.
