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

/**
 * Semantic skill groupings rendered in the About section's tabbed skills view.
 */
export const skillCategories: readonly SkillCategory[] = [
  {
    id: "cloud-devops",
    label: "Cloud & DevOps",
    skills: [
      "DOCKER",
      "TERRAFORM",
      "LINUX",
      "NETWORKING",
      "AZURE",
      "GITHUB ACTIONS",
      "GOOGLE CLOUD",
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
 * Return a theme-safe shadcn Badge variant backed by WCAG AA semantic tokens.
 */
export function getTechBadgeVariant(tech: string): TechBadgeVariant {
  return getSkillCategory(tech) ? "secondary" : "outline";
}
