export interface PipelineStep {
  label: string;
  detail: string;
}

export interface FeaturedProjectData {
  eyebrow: string;
  title: string;
  summary: string;
  contribution: string;
  technologies: readonly string[];
  repositoryUrl: string;
  projectsHref: string;
  pipeline: readonly PipelineStep[];
}

export interface SupportingProjectData {
  category: string;
  title: string;
  summary: string;
  href: string;
}

export interface CapabilityData {
  index: string;
  title: string;
  description: string;
  evidence: string;
}

export const heroStack = [
  "Azure",
  "Terraform",
  "Docker",
  "TypeScript",
  "Node.js",
] as const;

export const featuredProject: FeaturedProjectData = {
  eyebrow: "Selected infrastructure project",
  title: "Cloud Portfolio IaC",
  summary:
    "An Azure-hosted static web platform provisioned with Bicep Infrastructure as Code and automated GitHub Actions delivery on a Next.js monorepo.",
  contribution:
    "Defined the Azure Static Web Apps resource in Bicep, wired GitHub Actions to build and deploy the web application, and organized the codebase as a Turborepo workspace.",
  technologies: [
    "Azure Bicep",
    "Azure Static Web Apps",
    "GitHub Actions",
    "Turborepo",
    "Next.js",
  ],
  repositoryUrl: "https://github.com/naori11/personal-portfolio",
  projectsHref: "#projects",
  pipeline: [
    {
      label: "Push to main",
      detail: "GitHub Actions starts the portfolio delivery workflow.",
    },
    {
      label: "Build static export",
      detail: "pnpm builds the web workspace into apps/web/out.",
    },
    {
      label: "Deploy artifact",
      detail: "Azure Static Web Apps publishes the generated site.",
    },
  ],
};

export const supportingProjects: readonly SupportingProjectData[] = [
  {
    category: "Connected cloud system",
    title: "KidSync: Smart RFID Security",
    summary:
      "An RFID verification system backed by Supabase cloud services, connecting ESP32 and RC522 hardware with a Flutter client.",
    href: "#projects",
  },
  {
    category: "Server-hosted application",
    title: "Coffeetory POS",
    summary:
      "A PHP and MySQL inventory and POS system deployed on local LAMP server infrastructure for small-retail operations.",
    href: "#projects",
  },
];

export const capabilities: readonly CapabilityData[] = [
  {
    index: "01",
    title: "Cloud & infrastructure",
    description:
      "Provision and harden cloud environments, virtual networks, and Infrastructure as Code for repeatable, resilient deployments.",
    evidence:
      "This portfolio provisions Azure Static Web Apps via Bicep alongside production Azure-to-GCP cloud migrations.",
  },
  {
    index: "02",
    title: "DevOps & delivery automation",
    description:
      "Automate containerized builds, CI/CD pipelines, and observability stacks so releases move predictably from commit to production.",
    evidence:
      "GitHub Actions, Docker, Terraform, Kubernetes, Prometheus, and Grafana workflows across portfolio and sandbox projects.",
  },
  {
    index: "03",
    title: "Backend & connected systems",
    description:
      "Build supporting APIs, relational data layers, and hardware integrations structured to run reliably on cloud platforms.",
    evidence:
      "KidSync pairs ESP32 hardware with Supabase cloud services, while Coffeetory runs inventory and sales on PHP and MySQL.",
  },
];
