import {
  siArduino,
  siDocker,
  siEspressif,
  siFastapi,
  siFlutter,
  siGithub,
  siGithubactions,
  siGooglecloud,
  siGooglegemini,
  siGrafana,
  siJavascript,
  siKubernetes,
  siLinux,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siPrometheus,
  siPython,
  siSupabase,
  siTailwindcss,
  siTerraform,
  siTurborepo,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";

export type SkillCategoryId =
  | "cloud-devops"
  | "backend-data"
  | "languages-frameworks"
  | "hardware-iot";

export type TechBadgeVariant = "secondary" | "outline";

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
  skills: readonly string[];
}

export type TechIconSpec =
  | { kind: "simple"; path: string; colorClass: string }
  | { kind: "azure"; colorClass: string }
  | { kind: "networking"; colorClass: string }
  | { kind: "none"; colorClass: string };

export interface TechBadgeMeta {
  variant: TechBadgeVariant;
  icon: TechIconSpec;
}

/**
 * Semantic skill groupings rendered in the About section's tabbed skills view.
 */
export const skillCategories: readonly SkillCategory[] = [
  {
    id: "cloud-devops",
    label: "Cloud & DevOps",
    skills: [
      "AZURE",
      "GOOGLE CLOUD",
      "TERRAFORM",
      "DOCKER",
      "GITHUB ACTIONS",
      "LINUX",
      "NETWORKING",
    ],
  },
  {
    id: "backend-data",
    label: "Backend & Data",
    skills: ["SUPABASE", "MYSQL", "POSTGRESQL", "GEMINI API", "GITHUB API"],
  },
  {
    id: "languages-frameworks",
    label: "Languages & Frameworks",
    skills: [
      "PYTHON",
      "JAVASCRIPT",
      "PHP",
      "NEXT.JS",
      "FLUTTER",
      "FASTAPI",
      "TAILWIND CSS",
      "TURBOREPO",
    ],
  },
  {
    id: "hardware-iot",
    label: "Hardware & IoT",
    skills: ["ESP32", "ARDUINO"],
  },
];

function simpleIcon(icon: SimpleIcon, colorClass: string): TechIconSpec {
  return { kind: "simple", path: icon.path, colorClass };
}

const TECH_ICON_MAP: Record<string, TechIconSpec> = {
  TYPESCRIPT: simpleIcon(siTypescript, "text-[#235A97] dark:text-[#60A5FA]"),
  "NODE.JS": simpleIcon(siNodedotjs, "text-[#3C873A] dark:text-[#6CC24A]"),
  DOCKER: simpleIcon(siDocker, "text-[#115E9B] dark:text-[#70B5FF]"),
  AZURE: { kind: "azure", colorClass: "text-[#0067B8] dark:text-[#79C0FF]" },
  "AZURE BICEP": {
    kind: "azure",
    colorClass: "text-[#0067B8] dark:text-[#79C0FF]",
  },
  "AZURE STATIC WEB APPS": {
    kind: "azure",
    colorClass: "text-[#0067B8] dark:text-[#79C0FF]",
  },
  TERRAFORM: simpleIcon(siTerraform, "text-[#5C358C] dark:text-[#AA80E0]"),
  LINUX: simpleIcon(siLinux, "text-[#8A6200] dark:text-[#FCC624]"),
  NETWORKING: {
    kind: "networking",
    colorClass: "text-[#0F766E] dark:text-[#6BD8CB]",
  },
  "GITHUB ACTIONS": simpleIcon(
    siGithubactions,
    "text-[#0969DA] dark:text-[#58A6FF]",
  ),
  "GOOGLE CLOUD": simpleIcon(
    siGooglecloud,
    "text-[#1A56DB] dark:text-[#70B5FF]",
  ),
  SUPABASE: simpleIcon(siSupabase, "text-[#15803D] dark:text-[#3ECF8E]"),
  MYSQL: simpleIcon(siMysql, "text-[#00618A] dark:text-[#FFAD33]"),
  POSTGRESQL: simpleIcon(siPostgresql, "text-[#244B6B] dark:text-[#79B8FF]"),
  "GEMINI API": simpleIcon(
    siGooglegemini,
    "text-[#1A56DB] dark:text-[#8AB4F8]",
  ),
  "GITHUB API": simpleIcon(siGithub, "text-foreground"),
  PYTHON: simpleIcon(siPython, "text-[#1F5075] dark:text-[#FFD43B]"),
  JAVASCRIPT: simpleIcon(siJavascript, "text-[#8A7500] dark:text-[#F7DF1E]"),
  PHP: simpleIcon(siPhp, "text-[#4D5080] dark:text-[#B0B3FF]"),
  "NEXT.JS": simpleIcon(siNextdotjs, "text-foreground"),
  FLUTTER: simpleIcon(siFlutter, "text-[#02569B] dark:text-[#4FC3F7]"),
  FASTAPI: simpleIcon(siFastapi, "text-[#006E62] dark:text-[#00F2FE]"),
  "TAILWIND CSS": simpleIcon(
    siTailwindcss,
    "text-[#0369A1] dark:text-[#38BDF8]",
  ),
  TURBOREPO: simpleIcon(siTurborepo, "text-[#C2410C] dark:text-[#FF9248]"),
  ESP32: simpleIcon(siEspressif, "text-[#B91C1C] dark:text-[#FF6B6B]"),
  ARDUINO: simpleIcon(siArduino, "text-[#007377] dark:text-[#2DD4BF]"),
  KUBERNETES: simpleIcon(siKubernetes, "text-[#1B52C0] dark:text-[#6297FF]"),
  PROMETHEUS: simpleIcon(siPrometheus, "text-[#C2330D] dark:text-[#FF7854]"),
  GRAFANA: simpleIcon(siGrafana, "text-[#C45300] dark:text-[#FF8A33]"),
};

const skillCategoryLookup = new Map<string, SkillCategory>(
  skillCategories.flatMap((category) =>
    category.skills.map((skill) => [skill.toUpperCase(), category] as const),
  ),
);

/**
 * Resolve the semantic skill category for a technology name (case-insensitive).
 */
export function getSkillCategory(tech: string): SkillCategory | null {
  const normalized = tech.trim().toUpperCase();
  if (!normalized) {
    return null;
  }
  return skillCategoryLookup.get(normalized) ?? null;
}

/**
 * Return a theme-safe uniform shadcn Badge variant.
 */
export function getTechBadgeVariant(tech: string): TechBadgeVariant {
  return getSkillCategory(tech) ? "secondary" : "outline";
}

/**
 * Resolve uniform badge variant and colored brand icon metadata for a technology label.
 */
export function getTechBadgeMeta(tech: string): TechBadgeMeta {
  const normalized = tech.trim().toUpperCase();
  return {
    variant: getTechBadgeVariant(tech),
    icon: TECH_ICON_MAP[normalized] ?? {
      kind: "none",
      colorClass: "text-muted-foreground",
    },
  };
}
