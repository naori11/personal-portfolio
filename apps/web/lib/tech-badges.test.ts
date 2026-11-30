import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  getSkillCategory,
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

describe("skillCategories", () => {
  it("defines the four semantic skill categories with non-empty unique skills", () => {
    expect(skillCategories.map((category) => category.label)).toEqual([
      "Cloud & DevOps",
      "Backend & Data",
      "Languages & Frameworks",
      "Hardware & IoT",
    ]);

    expect(skillCategories.map((category) => category.id)).toEqual([
      "cloud-devops",
      "backend-data",
      "languages-frameworks",
      "hardware-iot",
    ]);

    const allSkills = skillCategories.flatMap((category) => category.skills);
    expect(allSkills.length).toBeGreaterThan(0);
    expect(new Set(allSkills).size).toBe(allSkills.length);
    for (const category of skillCategories) {
      expect(category.skills.length).toBeGreaterThan(0);
    }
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
    expect(getSkillCategory("supabase")?.label).toBe("Backend & Data");
    expect(getSkillCategory("FastAPI")?.label).toBe("Languages & Frameworks");
    expect(getSkillCategory("arduino")?.label).toBe("Hardware & IoT");
  });

  it("returns null for unknown or blank technologies", () => {
    expect(getSkillCategory("UNKNOWN_TECH")).toBeNull();
    expect(getSkillCategory("")).toBeNull();
    expect(getSkillCategory("   ")).toBeNull();
  });
});

describe("getTechBadgeVariant", () => {
  it("returns semantic shadcn Badge variants for known and unknown technologies", () => {
    for (const category of skillCategories) {
      for (const skill of category.skills) {
        expect(getTechBadgeVariant(skill)).toBe("secondary");
      }
    }
    expect(getTechBadgeVariant("terraform")).toBe("secondary");
    expect(getTechBadgeVariant("UNKNOWN_TECH")).toBe("outline");
    expect(getTechBadgeVariant("")).toBe("outline");
  });

  it("excludes legacy broken classes, external SVG mask URLs, and hardcoded hex strings", () => {
    const source = readTechBadgesSource();

    expect(source).not.toContain("bg-canvas-surface-subtle");
    expect(source).not.toContain("text-content-text");
    expect(source).not.toContain("border-structure-border");
    expect(source).not.toContain("cdn.jsdelivr.net");
    expect(source).not.toContain("raw.githubusercontent.com");
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });
});
