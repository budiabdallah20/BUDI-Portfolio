import { describe, expect, it } from "vitest";
import { isSampleCredential, publishedCredentials, type Credential } from "@/data/certificate-archive";
import { showcaseProjects } from "@/data/showcase-projects";
import type { RemoteContent } from "@/lib/content";
import { issuedCredentialCount, publishedProjectCount } from "./cinematic-counts";

describe("cinematic hero statistics", () => {
  it("holds credentials from public display and identifies known samples", () => {
    expect(publishedCredentials).toEqual([]);
    expect(isSampleCredential({ id: "study-example", image: "" })).toBe(true);
    expect(isSampleCredential({ id: "cert-cert-aws-24", image: "" })).toBe(true);
    expect(isSampleCredential({ id: "verified-fixture", image: "/images/real.pdf" })).toBe(false);
  });

  it("excludes mock and hidden credentials and deduplicates issue records", () => {
    const credential: Credential = { id: "cert-1", titleEn: "Web development", titleFr: "", issuerEn: "Example", code: "ABC", year: "2024", image: "" };
    expect(issuedCredentialCount([
      credential,
      { ...credential, id: "copy-1", titleEn: "  Web   Development ", code: "" },
      { ...credential, id: "copy-2", titleEn: "Localized title" },
      { ...credential, id: "cert-2", code: "DEF", year: "2025" },
      { ...credential, id: "study-example", year: "2026" },
      { ...credential, id: "private", year: "2027", visible: false },
    ], false)).toBe(2);
  });

  it("counts published showcase identities once and preserves the offline source", () => {
    const project = (id: string, title: string, github: string, visible = true): RemoteContent["projects"][number] => ({
      id, title, github, visible, tech: [], status: "completed", titleFr: "", desc: "", descFr: "",
      opensource: true, category: "", period: "", year: "", demo: "", image: "", roleEn: "", roleFr: "",
      timelineEn: "", timelineFr: "", briefEn: [], briefFr: [], sponsored: false, gallery: [], demoEmbed: "",
      impactEn: "", impactFr: "", clientName: "", clientLogo: "", teamSize: 1, tags: [], featured: false,
      progress: 100, version: "", changelog: [], seoSlug: "", seoDesc: "",
    });
    const content: RemoteContent = {
      projects: [
        project("one", "Product", "https://github.com/example/product"),
        project("duplicate", "Duplicate", "https://github.com/example/product/"),
        project("draft", "Draft", "https://github.com/example/draft", false),
        project("retired", "Massar", "https://github.com/example/massar"),
      ],
      likes: {}, settings: null, certs: [], services: [], skills: [], visitsTotal: 0,
    };
    expect(publishedProjectCount(content, "en")).toBe(4);
    expect(publishedProjectCount(null, "fr")).toBe(showcaseProjects(null, "fr").length);
  });
});
