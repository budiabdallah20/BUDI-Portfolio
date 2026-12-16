import { describe, expect, it } from "vitest";
import { profileLinkedData, publicPageLinkedData, serializeLinkedData } from "./linked-data";

describe("public linked data", () => {
  it("preserves JSON data without opening another HTML element", () => {
    const original = { name: "</script><script>example</script>" };
    const encoded = serializeLinkedData(original);
    expect(encoded).not.toContain("<");
    expect(JSON.parse(encoded)).toEqual(original);
  });
  it("uses the same verified owner entity on both localized profiles", () => {
    expect(profileLinkedData("en")["@graph"][1]["@id"]).toEqual(profileLinkedData("fr")["@graph"][1]["@id"]);
    expect(profileLinkedData("fr")["@graph"][2].url).toMatch(/\/fr$/);
  });
  it("uses a page-specific work and matching breadcrumb current URL", () => {
    const graph = publicPageLinkedData({ lang: "fr", suffix: "/projects/lamma", title: "LAMMA", description: "A local game", work: "SoftwareApplication" })["@graph"];
    expect(graph.map(entry => entry["@type"])).toEqual(["WebPage", "BreadcrumbList", "SoftwareApplication"]);
    expect(graph[1].itemListElement?.[1].item).toEqual(graph[0].url);
  });
});
