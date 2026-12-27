import { describe, expect, it } from "vitest";
import { canonicalTechnology, skillMatchesTech } from "@/lib/skill-usage";
import { studioProjectTechnologies } from "@/lib/studio-projects";
import { projectSlug, showcaseProjects } from "./showcase-projects";
import { techLogo } from "./techLogos";

describe("showcase project technologies", () => {
  it.each(["en", "fr"] as const)("publishes current galleries and links in %s", lang => {
    const entries = showcaseProjects(null, lang);
    const portfolio = entries.find(project => project.budi);
    const game = entries.find(project => project.lamma);
    expect(portfolio).toMatchObject({
      title: "BUDI Portfolio", status: "available", demo: "https://budi-portfolio-dev.vercel.app",
      repo: "https://github.com/budiabdallah20/BUDI-Portfolio",
    });
    expect(portfolio?.gallery).toHaveLength(10);
    expect(portfolio?.gallery[0]).toBe("/images/projects/budi-portfolio/ascension-hero.webp");
    expect(game?.status).toBe("in-progress");
    expect(game?.gallery).toHaveLength(9);
    expect(game?.tech).toContain("AsyncStorage");
    expect(game?.demo).toBeUndefined();
    expect(game).toMatchObject({ repo: "https://github.com/budiabdallah20/lamma", demoComingSoon: true });
    const restaurant = entries.find(project => project.sheikh);
    expect(restaurant).toMatchObject({ repo: "https://github.com/budiabdallah20/al-sheikh-restaurant", demoComingSoon: true, status: "in-progress" });
    expect(restaurant?.demo).toBeUndefined();
    expect(restaurant && projectSlug(restaurant)).toBe("al-sheikh");
    expect(restaurant?.gallery).toHaveLength(6);
    const academic = entries.find(project => project.raqib);
    expect(academic).toMatchObject({
      repo: "https://github.com/budiabdallah20/raqib", demoComingSoon: true, status: "in-progress",
    });
    expect(academic?.demo).toBeUndefined();
    expect(academic?.timeline).toMatch(lang === "en" ? /Phase 4 has not started/ : /phase 4 n’a pas commencé/);
    expect(entries.filter(project => project.demoComingSoon).map(projectSlug).sort()).toEqual(["al-sheikh", "lamma", "raqib"]);
    expect([...(game?.tech ?? []), ...(restaurant?.tech ?? [])].every(name => techLogo(name))).toBe(true);
  });

  it.each(["en", "fr"] as const)("keeps LAMMA active and Dental archived in %s", lang => {
    const projects = showcaseProjects(null, lang);
    expect(projects).toHaveLength(4);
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
