import { expect, test } from "@playwright/test";

test.use({
  baseURL: process.env.BUDI_TEST_BASE ?? "http://127.0.0.1:3000",
  launchOptions: { executablePath: process.env.BUDI_TEST_CHROMIUM },
  reducedMotion: "reduce",
});

test("the public archive stays hidden and the existing About data is localized", async ({ page, request }) => {
  await page.goto("/fr");
  const about = page.locator("#about");
  await expect(about.getByRole("heading", { name: "En cours d’apprentissage" })).toBeVisible();
  await expect(about.getByText("Cybersécurité", { exact: true })).toBeVisible();
  await expect(about.locator("#budi-code li")).toHaveCount(5);
  await expect(about.locator('[data-fact="website-age"]')).toHaveCount(0);
  await expect(page.locator("#certificates, a[href*='#certificates']")).toHaveCount(0);
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).not.toContain("#certificates");
});

test("the case gallery supports keyboard stepping and restores focus", async ({ page }) => {
  await page.goto("/en/projects/lamma");
  const gallery = page.getByRole("region", { name: "Project gallery" });
  const first = gallery.getByRole("button", { name: "Opening sequence" });
  await first.click();
  const dialog = page.getByRole("dialog", { name: "Project gallery" });
  await expect(dialog.getByRole("img", { name: "Opening sequence" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("status")).toHaveText("Main poster · 2 / 9");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();
  await expect(page.locator("video")).toHaveCount(0);
});

test("a touch exhibit opens its inline study and restores focus without animation", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto("/en#skills");
    await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 20000 });
    const react = page.locator("[data-skill-card]").filter({ has: page.getByText("React", { exact: true }) });
    await react.tap();
    const detail = page.getByRole("article", { name: "React" });
    await expect(detail).toBeVisible();
    await detail.getByRole("button", { name: "Back to exhibition" }).tap();
    await expect(react).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(react).toBeFocused();
    await expect.poll(() => react.evaluate(node => getComputedStyle(node, "::before").opacity)).toBe("1");
    await expect(react.locator(".skill-museum-mark")).toHaveCSS("transition-duration", "0s");
  } finally {
    await context.close();
  }
});
