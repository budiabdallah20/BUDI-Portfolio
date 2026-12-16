import { expect, it } from "vitest";
import type { RemoteContent } from "@/lib/content";
import { editorialSkills } from "./editorial-skills";

it("keeps case-to-skill links stable when the homepage switches between live and bundled data", () => {
  const content: RemoteContent = {
    projects: [], services: [], certs: [], settings: null, visitsTotal: 0, likes: {},
    skills: [{
      id: "skill-database-id", name: "React", cat: "frontend", level: 80, proof: "portfolio",
      logo: "", icon: "", detailEn: "", detailFr: "", visible: true, years: 2,
      learningNow: false, certId: "", featured: false, order: 0,
    }],
  };
  const bundled = editorialSkills(null, "en").find(skill => skill.technology === "react");
  const live = editorialSkills(content, "fr").find(skill => skill.technology === "react");
  expect(bundled?.anchor).toBe("work-skill-react");
  expect(live?.anchor).toBe(bundled?.anchor);
  expect(live?.legacyAnchor).toBe("work-skill-skill-database-id");
});
