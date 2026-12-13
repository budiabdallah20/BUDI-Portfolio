import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { MySetup } from "./PersonalSections";
import { Prayer } from "./Remembrance";
import { CaseMilestones, MilestoneLabels } from "./Milestones";

vi.mock("@/data/human-side", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/data/human-side")>();
  const bilingual = (text: string) => ({ en: text, fr: text });
  const image = (src: string) => ({
    src,
    alt: bilingual("Fixture screenshot"),
    width: 600,
    height: 400,
  });
  const projectMilestones: typeof actual.projectMilestones = [
    {
      kind: "website",
      projectSlug: "verified-fixture",
      title: bilingual("Historical fixture"),
      createdOn: "2024-01-02",
      originalStack: ["HTML"],
      story: bilingual("Project origin"),
      challenges: bilingual("Early challenge"),
      lessons: bilingual("Learned lesson"),
      screenshots: {
        original: image("/original.webp"),
        current: image("/current.webp"),
      },
      repositoryUrl: "https://github.com/example/fixture",
    },
  ];
  return {
    ...actual,
    projectMilestones,
    milestonesFor: (slug: string) =>
      actual.milestonesFor(slug, projectMilestones),
  };
});

it("renders only the laptop as setup hardware", () => {
  const html = renderToStaticMarkup(<MySetup lang="fr" />);
  expect(html).toContain("HP ProBook");
  expect(html).toContain("SSD de 512 Go");
  expect(html).not.toContain("Tablette");
  expect(html).not.toContain("32 Go");
});

it("renders the closing prayer in Arabic and the route language", () => {
  const html = renderToStaticMarkup(<Prayer lang="en" />);
  expect(html).toContain("Before You Leave");
  expect(html).toContain("دعوة لأبي");
  expect(html).toContain("اللهم اغفر لأبي وارحمه");
  expect(html).toContain("Copy the Arabic prayer");
});

it("renders the first-website label and comparison only on the linked case", () => {
  const label = renderToStaticMarkup(
    <MilestoneLabels slug="verified-fixture" lang="en" />,
  );
  expect(label).toContain("My first website");
  const html = renderToStaticMarkup(
    <CaseMilestones slug="verified-fixture" lang="en" />,
  );
  for (const text of [
    "Historical fixture",
    "Before",
    "After",
    "2024-01-02",
    "Project origin",
    "Early challenge",
    "Learned lesson",
    "HTML",
    "https://github.com/example/fixture",
  ]) {
    expect(html).toContain(text);
  }
  expect(renderToStaticMarkup(<CaseMilestones slug="other" lang="en" />)).toBe(
    "",
  );
});
