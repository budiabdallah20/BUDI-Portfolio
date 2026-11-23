import { describe, expect, it } from "vitest";
import { canonicalTechnology, skillMatchesTech } from "@/lib/skill-usage";
import { studioProjectTechnologies } from "@/lib/studio-projects";
import { showcaseProjects } from "./showcase-projects";

describe("showcase project technologies", () => {
  it.each(["en", "fr"] as const)("links Vercel to all three published projects in %s", lang => {
    const projects = showcaseProjects(null, lang);
    expect(projects).toHaveLength(3);
    expect(projects.filter(project => project.tech.some(name => skillMatchesTech("Vercel", name)))).toHaveLength(3);
    expect(projects.every(project => new Set(project.tech.map(canonicalTechnology)).size === project.tech.length)).toBe(true);
  });

  it("merges saved tags with the known stack when the Dental repository link is absent", () => {
    const stack = studioProjectTechnologies({
      title: "Budi Dental — Clinic Management",
      tech: ["Postgres", "VERCEL", "A custom tool"],
      budi: false,
      raqib: false,
    });
    expect(stack).toContain("A custom tool");
    expect(stack).toContain("Zustand");
    expect(stack.filter(name => skillMatchesTech("PostgreSQL", name))).toEqual(["Postgres"]);
    expect(stack.filter(name => skillMatchesTech("Vercel", name))).toEqual(["VERCEL"]);
  });
});
