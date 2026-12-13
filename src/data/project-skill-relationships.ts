import { canonicalTechnology } from "@/lib/skill-usage";

const common = ["VS Code", "Git & GitHub", "Vitest", "Security Layers"] as const;

// The owner confirmed the common tools and Figma matrix. Source imports
// verify two Framer Motion relationships; the third project is unconfirmed.
export const projectSkillRelationships = {
  "budi-portfolio": [...common, "Figma", "Framer Motion"],
  raqib: [...common, "Figma", "Framer Motion"],
  lamma: common,
  "al-sheikh": [...common, "Figma"],
} as const;

const controlledTechnologies = new Set([
  "vscode", "git", "github", "git-github", "vitest", "securitylayers", "figma", "motion",
]);

export function projectSkillTechnologies(slug: string, existing: readonly string[]): string[] {
  if (!Object.hasOwn(projectSkillRelationships, slug)) return [...existing];
  const confirmed = projectSkillRelationships[slug as keyof typeof projectSkillRelationships];
  return [...existing.filter(name => !controlledTechnologies.has(canonicalTechnology(name))), ...confirmed];
}
