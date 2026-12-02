import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  getSkillCategory,
  getTechBadgeMeta,
  getTechBadgeVariant,
  skillCategories,
} from "./tech-badges";

function readTechBadgesSource(): string {
  const candidates = [
    resolve(process.cwd(), "lib/tech-badges.ts"),
    resolve(process.cwd(), "apps/web/lib/tech-badges.ts"),
  ];
  const target = candidates.find((candidate) => existsSync(candidate));
  if (!target) {
    throw new Error("Could not locate lib/tech-badges.ts");
  }
  return readFileSync(target, "utf8");
}

const ALL_PORTFOLIO_TECHNOLOGIES = [
  "TypeScript",
  "Node.js",
  "Docker",
  "Azure",
  "Azure Bicep",
  "Azure Static Web Apps",
  "Terraform",
  "Linux",
  "Networking",
  "GitHub Actions",
  "Google Cloud",
  "Supabase",
  "MySQL",
  "PostgreSQL",
  "Gemini API",
  "GitHub API",
  "Python",
  "JavaScript",
  "PHP",
  "Next.js",
  "Flutter",
  "FastAPI",
  "Tailwind CSS",
  "Turborepo",
  "ESP32",
  "Arduino",
  "Kubernetes",
  "Prometheus",
  "Grafana",
] as const;

describe("skillCategories", () => {
  it("defines the four semantic skill categories with Cloud & DevOps led by cloud platforms", () => {
    expect(skillCategories.map((category) => category.label)).toEqual([
      "Cloud & DevOps",
      "Backend & Data",
      "Languages & Frameworks",
      "Hardware & IoT",
    ]);

    expect(skillCategories[0]?.skills).toEqual([
      "AZURE",
      "GOOGLE CLOUD",
      "TERRAFORM",
      "DOCKER",
      "GITHUB ACTIONS",
      "LINUX",
      "NETWORKING",
    ]);

    const allSkills = skillCategories.flatMap((category) => category.skills);
    expect(allSkills.length).toBe(22);
    expect(new Set(allSkills).size).toBe(allSkills.length);
  });
});

describe("getSkillCategory", () => {
  it("resolves known technologies across all semantic categories", () => {
    expect(getSkillCategory("DOCKER")?.id).toBe("cloud-devops");
    expect(getSkillCategory("POSTGRESQL")?.id).toBe("backend-data");
    expect(getSkillCategory("NEXT.JS")?.id).toBe("languages-frameworks");
    expect(getSkillCategory("ESP32")?.id).toBe("hardware-iot");
  });

  it("normalizes case and surrounding whitespace", () => {
    expect(getSkillCategory("  docker  ")?.label).toBe("Cloud & DevOps");
    expect(getSkillCategory("FastAPI")?.label).toBe("Languages & Frameworks");
  });

  it("returns null for unknown or blank technologies", () => {
    expect(getSkillCategory("UNKNOWN_TECH")).toBeNull();
    expect(getSkillCategory("")).toBeNull();
    expect(getSkillCategory("   ")).toBeNull();
  });
});

describe("getTechBadgeMeta", () => {
  it("resolves colored icon metadata for all 29 portfolio technologies", () => {
    for (const tech of ALL_PORTFOLIO_TECHNOLOGIES) {
      const meta = getTechBadgeMeta(tech);
      expect(meta.icon.kind).not.toBe("none");
      expect(meta.icon.colorClass.length).toBeGreaterThan(0);
    }
  });

  it("returns neutral Badge variants and avoids external CDN icon URLs", () => {
    for (const category of skillCategories) {
      for (const skill of category.skills) {
        expect(getTechBadgeVariant(skill)).toBe("secondary");
      }
    }
    expect(getTechBadgeVariant("UNKNOWN_TECH")).toBe("outline");
    expect(getTechBadgeVariant("")).toBe("outline");
    expect(getTechBadgeVariant("terraform")).toBe("secondary");

    const source = readTechBadgesSource();
    expect(source).not.toContain("cdn.jsdelivr.net");
    expect(source).not.toContain("raw.githubusercontent.com");
    expect(source).not.toContain("bg-canvas-surface-subtle");
  });
});
