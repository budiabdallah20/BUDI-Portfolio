import { describe, expect, it } from "vitest";
import { canonicalTechnology, skillMatchesTech } from "@/lib/skill-usage";
import { studioProjectTechnologies } from "@/lib/studio-projects";
import { showcaseProjects } from "./showcase-projects";

describe("showcase project technologies", () => {
  it.each(["en", "fr"] as const)("publishes current galleries and links in %s", lang => {
    const entries = showcaseProjects(null, lang);
    const portfolio = entries.find(project => project.budi);
    const game = entries.find(project => project.lamma);
    expect(portfolio).toMatchObject({
      title: "BUDI Portfolio", status: "available", demo: "https://budi-portfolio-dev.vercel.app",
      repo: "https://github.com/budiabdallah20/BUDI-Portfolio",
    });
    expect(portfolio?.gallery).toHaveLength(4);
    expect(game?.status).toBe("in-progress");
    expect(game?.gallery).toHaveLength(9);
    expect(game?.tech).toContain("AsyncStorage");
    expect(game?.demo).toBeUndefined();
  });

  it.each(["en", "fr"] as const)("keeps LAMMA active and Dental archived in %s", lang => {
    const projects = showcaseProjects(null, lang);
    expect(projects).toHaveLength(3);
    expect(projects.filter(project => project.tech.some(name => skillMatchesTech("Vercel", name)))).toHaveLength(2);
    expect(projects.find(project => project.lamma)?.tech).toContain("Expo");
    expect(projects.some(project => /dental/i.test(project.title))).toBe(false);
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
