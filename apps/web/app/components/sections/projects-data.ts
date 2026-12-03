export type StatusTone = "emerald" | "cyan" | "amber";

export interface ProjectScreenshot {
  src: string;
  description: string;
}

export interface ProjectStatusBadgeData {
  text: string;
  tone: StatusTone;
}

export interface ProjectCaseStudy {
  problem: string;
  solution: string;
  architecture: string;
  challenges: string;
  results: string;
}

export interface Project {
  id: string;
  category: string;
  title: string;
  description: string;
  tech: string[];
  github: string | null;
  demo: string | null;
  screenshots: ProjectScreenshot[];
  statusBadge?: ProjectStatusBadgeData;
  bentoSpanClass: string;
  isFlagship?: boolean;
  caseStudy: ProjectCaseStudy;
}

export const STATUS_BADGE_CLASSES: Record<StatusTone, string> = {
  emerald:
    "border-emerald-700/35 bg-emerald-500/12 text-emerald-900 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  cyan: "border-cyan-700/35 bg-cyan-500/12 text-cyan-900 dark:border-cyan-400/30 dark:bg-cyan-500/15 dark:text-cyan-300",
  amber:
    "border-amber-700/35 bg-amber-500/12 text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300",
};

export const allProjects: Project[] = [
  {
    id: "juvan-tech",
    category: "Selected infrastructure project",
    title: "Cloud Portfolio IaC - JUVAN.TECH",
    statusBadge: {
      text: "LIVE // ACTIVE DEV",
      tone: "emerald",
    },
    description:
      "My personal portfolio website (this website literally), hosted on Azure with Bicep Infrastructure as Code and automated CI/CD on a Next.js monorepo. It serves as a live demo of cloud provisioning and continuous delivery workflows.",
    tech: ["AZURE", "GITHUB ACTIONS", "TURBOREPO", "NEXT.JS", "TAILWIND CSS"],
    github: "https://github.com/naori11/personal-portfolio",
    demo: "https://www.juvan.tech",
    screenshots: [
      {
        src: "/assets/projects/juvan.tech/homepage.png",
        description: "Homepage - Terminal-inspired UI",
      },
      {
        src: "/assets/projects/juvan.tech/projects.png",
        description: "Projects Page - Portfolio Overview",
      },
      {
        src: "/assets/projects/juvan.tech/about.png",
        description: "About Section - Professional Experience & Skills",
      },
      {
        src: "/assets/projects/juvan.tech/contact.png",
        description: "Contact Form - Interactive Inquiry System",
      },
    ],
    bentoSpanClass: "md:col-span-2 lg:col-span-7",
    isFlagship: true,
    caseStudy: {
      problem:
        "Needed an engineering portfolio that demonstrates cloud provisioning, Infrastructure as Code, and automated CI/CD delivery in production rather than relying on manual site deployments.",
      solution:
        "Built a Turborepo monorepo combining a statically exported Next.js frontend (apps/web/out) with an Azure Functions contact API (apps/api) backed by Resend, provisioned through Azure Bicep and deployed via GitHub Actions.",
      architecture:
        "Pushes to main trigger .github/workflows/ci.yml, which builds apps/web, removes root workspace lockfiles before Oryx packaging, and deploys apps/web/out plus apps/api to Azure Static Web Apps provisioned in infra/main.bicep alongside Log Analytics, Application Insights, and Sentry telemetry.",
      challenges:
        'Keeping Next.js output: "export" compatible with light and dark theme hydration without SSR visibility lockouts, stripping root lockfiles prior to Azure Oryx packaging for apps/api, and meeting WCAG AA contrast across both architectural paper light mode and deep-navy dark mode.',
      results:
        "Automated commit-to-production delivery on www.juvan.tech, clean separation between static UI export and serverless /api/contact execution in one monorepo, and automated type-checking, linting, formatting, and Vitest verification.",
    },
  },
  {
    id: "maas",
    category: "Cloud & observability sandbox",
    title: "MaaS (Math-as-a-Service)",
    statusBadge: {
      text: "PERSONAL SANDBOX",
      tone: "cyan",
    },
    description:
      "A personal SaaS sandbox I built to practice cloud infrastructure, container orchestration, and observability alongside backend system design. Definitely not intended for commercial use, but structured for dedicated cloud deployment with Terraform, Kubernetes, Prometheus, and Grafana.",
    tech: [
      "AZURE",
      "TERRAFORM",
      "KUBERNETES",
      "DOCKER",
      "PROMETHEUS",
      "GRAFANA",
      "FASTAPI",
      "POSTGRESQL",
      "NEXT.JS",
      "TAILWIND CSS",
    ],
    github: null,
    demo: null,
    screenshots: [
      {
        src: "/assets/projects/maas/login.png",
        description: "Initiate Session - Enterprise Authentication",
      },
      {
        src: "/assets/projects/maas/signup.png",
        description: "Provision Account - User Registration",
      },
      {
        src: "/assets/projects/maas/calculator.png",
        description: "Calculator View - High-Precision Arithmetic",
      },
      {
        src: "/assets/projects/maas/history.png",
        description: "Calculation History - Enterprise Logs",
      },
      {
        src: "/assets/projects/maas/billing.png",
        description: "Subscription Management - Tiered Billing",
      },
    ],
    bentoSpanClass: "lg:col-span-5",
    caseStudy: {
      problem:
        "Needed a dedicated environment to practice multi-service cloud provisioning, Kubernetes container orchestration, and observability metrics alongside full-stack backend and authentication flows.",
      solution:
        "Architected a containerized FastAPI, PostgreSQL, and Next.js application structured for Azure deployment with Terraform IaC, Kubernetes manifests, Prometheus scraping, and Grafana dashboards.",
      architecture:
        "A Next.js frontend communicates with a FastAPI arithmetic and session service backed by PostgreSQL; Terraform provisions Azure infrastructure while Kubernetes manages workloads, paired with Prometheus metrics collection and Grafana dashboards.",
      challenges:
        "Coordinating container networking, database persistence, and Prometheus scrape endpoints consistently between local container runs and Kubernetes manifests while keeping observability overhead lightweight.",
      results:
        "Established an end-to-end IaC and observability sandbox covering session authentication, high-precision calculation history, tiered billing UI flows, and container telemetry workflows.",
    },
  },
  {
    id: "kidsync",
    category: "Connected cloud & IoT system",
    title: "KidSync: Smart RFID Security",
    description:
      "A student pickup and drop-off verification system backed by Supabase cloud services, attendance monitoring, SMS notifications, and an IoT-based Physical Turnstile gate. Connects ESP32 microcontrollers and RC522 scanners to a Flutter/Supabase backend.",
    tech: ["SUPABASE", "PYTHON", "FLUTTER", "ESP32"],
    github: "https://github.com/naori11/KidSync",
    demo: "https://ksync.netlify.app/",
    screenshots: [
      {
        src: "/assets/projects/kidsync/admin-overview.png",
        description: "Admin Dashboard - System Overview",
      },
      {
        src: "/assets/projects/kidsync/admin-parents-list.png",
        description: "Admin Dashboard - Parents & Guardians Management",
      },
      {
        src: "/assets/projects/kidsync/guard-verification.png",
        description: "Guard Dashboard - Manual Override & Verification",
      },
      {
        src: "/assets/projects/kidsync/guard-recent-activity.png",
        description: "Guard Dashboard - Recent Activity Logs",
      },
      {
        src: "/assets/projects/kidsync/parent-schedule.png",
        description: "Parent App - Pick-up & Drop-off Schedule",
      },
      {
        src: "/assets/projects/kidsync/parent-home.png",
        description: "Parent App - Real-time Status",
      },
      {
        src: "/assets/projects/kidsync/driver-students.png",
        description: "Driver App - Assigned Students List",
      },
      {
        src: "/assets/projects/kidsync/driver-schedule.png",
        description: "Driver App - Daily Route Schedule",
      },
      {
        src: "/assets/projects/kidsync/teacher-attendance.png",
        description: "Teacher Dashboard - Class Attendance",
      },
      {
        src: "/assets/projects/kidsync/teacher-schedule.png",
        description: "Teacher Dashboard - Class Schedule",
      },
    ],
    bentoSpanClass: "lg:col-span-4",
    caseStudy: {
      problem:
        "Schools needed verifiable student pickup and drop-off tracking at physical entry gates so guards, parents, teachers, and drivers share real-time attendance status instead of relying on paper logs.",
      solution:
        "Built an IoT-connected verification platform linking ESP32 microcontrollers and RC522 RFID scanners to Supabase cloud services, a Flutter client, multi-role web dashboards, and SMS notifications.",
      architecture:
        "ESP32 and RC522 readers capture student RFID scans at a physical turnstile gate and sync events via Python integration into Supabase (PostgreSQL and real-time auth/data), powering dedicated Admin, Guard, Parent, Driver, and Teacher views.",
      challenges:
        "Synchronizing physical RFID turnstile triggers reliably with cloud attendance state, supporting manual guard overrides when tags are unavailable, and structuring clear access flows across five user roles.",
      results:
        "Delivered a senior capstone platform with a live web deployment (ksync.netlify.app), real-time pickup and drop-off tracking, guard override workflows, and physical turnstile hardware integration.",
    },
  },
  {
    id: "coffeetory",
    category: "Server-hosted business system",
    title: "Coffeetory POS",
    description:
      "A point-of-sales and inventory management system built using LAMP stack (pure vanilla PHP yes) and deployed on local server infrastructure. Also the first system that I developed for a client-based academic thesis project—will be containerized and modernized in the near future probably (???).",
    tech: ["PHP", "MYSQL", "JAVASCRIPT"],
    github: "https://github.com/naori11/Coffeetory",
    demo: null,
    screenshots: [
      {
        src: "/assets/projects/coffeetory/login.png",
        description: "Authentication - Role-Based Portal Access",
      },
      {
        src: "/assets/projects/coffeetory/cashier-pos-menu.png",
        description: "Cashier POS - Real-Time Ordering & Menu Management",
      },
      {
        src: "/assets/projects/coffeetory/cashier-online-payment-modal.png",
        description:
          "Cashier POS - E-Wallet & Digital Payment Gateway (GCash / Maya)",
      },
      {
        src: "/assets/projects/coffeetory/cashier-discount-modal.png",
        description: "Cashier POS - Senior, PWD & Custom Discount Calculator",
      },
      {
        src: "/assets/projects/coffeetory/cashier-receipt-preview.png",
        description:
          "Cashier POS - Transaction Summary & Instant Receipt Modal",
      },
      {
        src: "/assets/projects/coffeetory/cashier-printable-receipt.png",
        description:
          "Cashier POS - Auto-Generated Printable Thermal Receipt (PDF)",
      },
      {
        src: "/assets/projects/coffeetory/inventory-stock-levels.png",
        description:
          "Inventory Clerk - Real-Time Stock Levels & Reorder Thresholds",
      },
      {
        src: "/assets/projects/coffeetory/inventory-movements-tracking.png",
        description:
          "Inventory Clerk - Automated Stock Deduction & Movement History",
      },
      {
        src: "/assets/projects/coffeetory/inventory-expiration-tracking.png",
        description:
          "Inventory Clerk - Batch Expiration Alert & Monitoring Matrix",
      },
      {
        src: "/assets/projects/coffeetory/inventory-supplier-management.png",
        description: "Inventory Clerk - Supplier Directory & Contact Records",
      },
      {
        src: "/assets/projects/coffeetory/admin-dashboard-overview.png",
        description:
          "Admin Panel - Executive Sales, Alerts & Best Sellers Dashboard",
      },
      {
        src: "/assets/projects/coffeetory/admin-user-accounts.png",
        description: "Admin Panel - Role & Account Access Control Management",
      },
      {
        src: "/assets/projects/coffeetory/admin-product-management.png",
        description: "Admin Panel - Product Catalog & COGS Pricing Control",
      },
      {
        src: "/assets/projects/coffeetory/admin-transaction-history.png",
        description: "Admin Panel - Multi-Period Sales & Transaction Analytics",
      },
      {
        src: "/assets/projects/coffeetory/admin-system-audit-logs.png",
        description: "Admin Panel - User Action Security Audit & System Logs",
      },
    ],
    bentoSpanClass: "lg:col-span-4",
    caseStudy: {
      problem:
        "A local cafe client needed unified point-of-sale checkout and ingredient-level inventory tracking to replace disconnected sales logs and unmonitored batch expirations.",
      solution:
        "Engineered a role-based LAMP stack web application in vanilla PHP, MySQL, and JavaScript deployed on local server infrastructure covering POS ordering, automated stock deductions, supplier records, and admin reporting.",
      architecture:
        "Vanilla PHP server routes interact with a relational MySQL schema tracking product COGS pricing, batch expiration alerts, stock movement histories, digital payment modals (GCash/Maya), senior/PWD discounts, and printable thermal PDF receipts.",
      challenges:
        "Keeping POS checkout and inventory stock deductions transactional in pure PHP and MySQL without an ORM, modeling batch-level expiration alerts, and separating permissions across cashier, inventory clerk, and admin portals.",
      results:
        "Delivered a client-tested academic thesis system unifying real-time POS billing, automated stock movement tracking, expiration monitoring, and multi-period audit and sales analytics on local server infrastructure.",
    },
  },
  {
    id: "ai-code-reviewer",
    category: "Containerized developer tooling",
    title: "AI Code Reviewer",
    statusBadge: {
      text: "In Progress",
      tone: "amber",
    },
    description:
      "Dockerized CLI and FastAPI assistant utilizing Google Gemini API and GitHub Webhooks to provide real-time pull request feedback with containerized deployment.",
    tech: ["DOCKER", "GITHUB API", "FASTAPI", "GEMINI API", "PYTHON"],
    github: "https://github.com/naori11/code-reviewer",
    demo: null,
    screenshots: [],
    bentoSpanClass: "lg:col-span-4",
    caseStudy: {
      problem:
        "Manual pull request reviews can miss routine structural issues or delay initial feedback cycles when reviewers are unavailable.",
      solution:
        "Developing a Dockerized CLI and FastAPI webhook assistant that listens to GitHub pull request events and returns structured feedback powered by the Google Gemini API.",
      architecture:
        "GitHub Webhooks forward pull request events to a containerized FastAPI service in Docker, which fetches diff context via the GitHub API, prompts the Google Gemini API for review feedback, and posts automated review comments back to the PR.",
      challenges:
        "Scoping large pull request diffs to fit prompt context budgets cleanly, validating incoming GitHub webhook payloads, and packaging both CLI execution and the FastAPI server inside one Docker workflow.",
      results:
        "Active build published on GitHub (naori11/code-reviewer) with FastAPI webhook routing, GitHub API diff integration, and a containerized Gemini review pipeline.",
    },
  },
];
