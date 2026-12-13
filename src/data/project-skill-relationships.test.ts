import { expect, test } from "vitest";
import { projectSkillTechnologies } from "./project-skill-relationships";
import { projectSlug, showcaseProjects } from "./showcase-projects";
import { skillMatchesTech, skillProjectUsage } from "@/lib/skill-usage";

test("verified project skills come from the same metadata in both locales", () => {
  for (const lang of ["en", "fr"] as const) {
    const projects = showcaseProjects(null, lang);
    const slugsFor = (name: string) => projects
      .filter(project => project.tech.some(technology => skillMatchesTech(name, technology)))
      .map(projectSlug).sort();
    const current = ["al-sheikh", "budi-portfolio", "lamma", "raqib"];
    for (const tool of ["VS Code", "Git & GitHub", "Vitest", "Security Layers"]) {
      expect(slugsFor(tool)).toEqual(current);
      expect(skillProjectUsage(tool, 80, projects).count).toBe(4);
    }
    expect(slugsFor("Figma")).toEqual(["al-sheikh", "budi-portfolio", "raqib"]);
    expect(slugsFor("Framer Motion")).toEqual(["budi-portfolio", "raqib"]);
  }
});

test("unverified remote tags cannot change the confirmed relationship matrix", () => {
  const technologies = projectSkillTechnologies("lamma", ["Figma", "Framer Motion", "React Native", "GitHub"]);
  expect(technologies).not.toContain("Figma");
  expect(technologies).not.toContain("Framer Motion");
  expect(technologies).toContain("React Native");
  expect(technologies).toContain("Git & GitHub");
  expect(projectSkillTechnologies("another-project", ["Figma"])).toEqual(["Figma"]);
});
