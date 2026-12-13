import { describe, expect, it } from "vitest";
import {
  fileNowContent,
  formatPersonalDate,
  milestonesFor,
  publicHttpsUrl,
  type ProjectMilestone,
} from "./human-side";
import { nowSchema } from "@/lib/budi-now-content";

describe("BUDI Now content", () => {
  it("uses the verified project identity and keeps the editorial update date stable", async () => {
    const { updatedOn, ...profile } = await fileNowContent.read();
    expect(profile.project).toMatchObject({
      name: "FINORA",
      arabicName: "فينورا",
      logo: "/images/personal/finora-lockup.svg",
    });
    expect(profile.education).toMatchObject({ year: "2026–2027" });
    expect(nowSchema.parse(profile)).toEqual(profile);
    expect((await fileNowContent.read()).updatedOn).toBe(updatedOn);
    expect(formatPersonalDate(updatedOn, "fr")).toBe("13 déc. 2026");
  });

  it("validates editable settings and keeps missing owner content unpublished", () => {
    expect(nowSchema.safeParse({ status: "very busy" }).success).toBe(false);
    expect(milestonesFor("lamma")).toEqual([]);
  });

  it("resolves milestones by the verified project's slug, regardless of ordering", () => {
    const item: ProjectMilestone = {
      kind: "website",
      projectSlug: "verified-site",
      title: { en: "First site", fr: "Premier site" },
      createdOn: "2024-03-21",
      originalStack: ["HTML"],
      story: { en: "Origin", fr: "Origine" },
      challenges: { en: "Layout", fr: "Mise en page" },
      lessons: { en: "Semantics", fr: "Sémantique" },
    };
    expect(milestonesFor("latest-site", [item])).toEqual([]);
    expect(milestonesFor("verified-site", [item])).toEqual([item]);
  });

  it("only links to HTTPS and rejects embedded credentials", () => {
    expect(publicHttpsUrl("https://example.org/project")).toBeTruthy();
    expect(publicHttpsUrl("http://example.org/project")).toBeUndefined();
    expect(publicHttpsUrl("https://owner:password@example.org")).toBeUndefined();
  });
});
