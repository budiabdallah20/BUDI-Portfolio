import { expect, test } from "@playwright/test";

const baseURL = process.env.BUDI_TEST_BASE || "http://127.0.0.1:3019";
test.use({ baseURL, reducedMotion: "reduce", launchOptions: { executablePath: process.env.BUDI_TEST_CHROMIUM } });

test("BUDI is the only featured project and verified project counts order the exhibition", async ({ page }) => {
  await page.goto("/en");
  const projects = page.locator("#projects article.proof-project");
  await expect(projects.first()).toContainText("BUDI Portfolio");
  await expect(page.locator("#projects [data-featured=true]")).toHaveCount(1);
  await expect(page.locator("#skills .skill-museum-shelves")).toHaveCount(1);
  const shelves = await page.locator(".skill-museum-shelves").evaluateAll(nodes => nodes.map(node =>
    Array.from(node.querySelectorAll<HTMLElement>("[data-skill-card]"), skill => ({
      count: Number(skill.dataset.projectCount),
      name: skill.querySelector("strong")!.textContent!,
    })),
  ));
  const order = new Intl.Collator("en", { sensitivity: "base", numeric: true });
  for (const skills of shelves) expect(skills).toEqual([...skills].sort((a, b) => b.count - a.count || order.compare(a.name, b.name)));
  expect(shelves.flat().some(skill => skill.count === 0)).toBe(true);
});

test("the museum filters exhibits and keeps the detail view in browser history", async ({ page }) => {
  await page.goto("/en#skills");
  const search = page.getByRole("searchbox", { name: "Search technologies" });
  await search.fill("react");
  await expect(page.locator(".skill-museum-exhibit:visible")).toHaveCount(2);
  await expect(page.locator(".skill-museum-counter-number")).toHaveText("2");
  const react = page.locator(".skill-museum-exhibit").filter({ has: page.getByText("React", { exact: true }) });
  await react.click();
  await expect(page.locator("#skill-museum-study-title")).toHaveText("React");
  await page.getByRole("button", { name: "Next technology" }).click();
  await expect(page.locator("#skill-museum-study-title")).toHaveText("React Native");
  await expect(page).toHaveURL(/#exhibit-work-skill-reactnative$/);
  await page.goBack();
  await expect(react).toBeFocused();
  await expect(search).toHaveValue("react");
  await page.goForward();
  await expect(page.locator("#skill-museum-study-title")).toHaveText("React Native");
  await page.getByRole("button", { name: "Previous technology" }).click();
  await expect(page.locator("#skill-museum-study-title")).toHaveText("React");
  await page.getByRole("button", { name: "Back to exhibition" }).click();
  await expect(page).toHaveURL(/#skills$/);
  await expect(react).toBeFocused();
  await expect(search).toHaveValue("react");
});

test("the exhibition return stays at skills after entering from the plain home URL", async ({ page }) => {
  await page.goto("/en");
  const react = page.locator("#work-skill-react");
  await react.click();
  await page.getByRole("button", { name: "Back to exhibition" }).click();
  await expect(page).toHaveURL(/\/en#skills$/);
  await expect(react).toBeFocused();
  await expect(react).toBeInViewport();
});

test("the Command Center protects text inputs and supports keyboard navigation and focus return", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("[data-entered=true]")).toBeAttached();
  await expect(page.getByRole("button", { name: "Command Center" })).toHaveCount(0);
  const opener = page.locator(".cinema-header-inner .cinema-brand");
  await opener.focus();
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: "Command Center" });
  const search = dialog.getByRole("combobox", { name: "Search commands" });
  await expect(search).toBeFocused();
  await search.fill("where-no-command-exists");
  await expect(dialog.getByText("No commands match.", { exact: false })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  const skillSearch = page.getByRole("searchbox", { name: "Search technologies" });
  await skillSearch.focus();
  await page.keyboard.press("Control+k");
  await expect(dialog).toBeHidden();
  await opener.focus();
  await page.keyboard.press("Control+k");
  await search.fill("raqib");
  const matches = dialog.getByRole("option", { name: /^raqib/i });
  await expect(matches.first()).toHaveAttribute("aria-selected", "true");
  await search.press("ArrowDown");
  await expect(matches.nth(1)).toHaveAttribute("aria-selected", "true");
  await search.press("ArrowUp");
  await expect(matches.first()).toHaveAttribute("aria-selected", "true");
  await search.fill("support page");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/en\/support$/, { timeout: 20000 });
});

test("sitemap and raw localized HTML expose canonical routes and valid page-specific entities", async ({ request, page }) => {
  const crawler = { headers: { "User-Agent": "Googlebot" } };
  const sitemap = await (await request.get("/sitemap.xml", crawler)).text();
  expect(sitemap).toContain("/en/projects/budi-portfolio");
  expect(sitemap).toContain("/fr/projects/raqib");
  expect(sitemap).toContain("/fr/projects/al-sheikh");
  expect(sitemap).toContain("/fr/support");
  expect(sitemap).not.toMatch(/<loc>[^<]*(#|localhost|\/admin|\/certificates)/);
  expect(sitemap).not.toContain("<lastmod>");
  const french = await (await request.get("/fr", crawler)).text();
  expect(french).toMatch(/<html lang="fr"/);
  await page.goto("/fr/projects/lamma");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", /https:\/\/[^/]+\/fr\/projects\/lamma$/);
  await expect(page.locator("link[hreflang=en]")).toHaveAttribute("href", /\/en\/projects\/lamma$/);
  await expect(page.locator("meta[property='og:locale']")).toHaveAttribute("content", "fr_FR");
  const entities = await page.locator('script[type="application/ld+json"]').evaluateAll(scripts =>
    scripts.flatMap(script => JSON.parse(script.textContent ?? "{}")["@graph"] ?? []));
  expect(entities.map(entity => entity["@type"])).toEqual(["WebPage", "BreadcrumbList", "SoftwareApplication"]);
});
