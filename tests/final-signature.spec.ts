import { expect, test } from "@playwright/test";

test.use({
  baseURL: process.env.BUDI_TEST_BASE || "http://localhost:3000",
  reducedMotion: "reduce",
  launchOptions: { executablePath: process.env.BUDI_TEST_CHROMIUM },
});

test("the localized home exposes the final signature and preserves native home navigation", async ({ page, request }) => {
  await page.goto("/fr");
  await expect(page).toHaveTitle("BUDI Portfolio");
  await expect(page.locator("[data-entered=true]")).toBeAttached();
  const welcome = page.locator(".signature-welcome");
  await expect(welcome).toBeVisible();
  const box = (await welcome.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(viewport.width - box.x - box.width).toBeGreaterThanOrEqual(10);
  expect(viewport.height - box.y - box.height).toBeLessThan(28);
  const brand = page.locator(".cinema-brand-group .home-brand-link");
  await page.keyboard.press("Tab");
  await brand.focus();
  await expect(brand.locator(".home-brand-arrow")).toHaveCSS("opacity", "1");
  await page.locator("#about").evaluate(node => node.scrollIntoView({ behavior: "instant" }));
  await brand.press("Enter");
  await expect(page).toHaveURL(/\/fr#home$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(4);
  await expect(page.locator("footer #father-prayer [lang=ar][dir=rtl]")).toHaveCount(1);
  await expect(page.locator(".cinema-about-clubs + #my-setup")).toHaveCount(1);
  await expect(page.locator('link[rel="icon"][href="/icons/budi-tab.svg"]')).toHaveCount(1);
  expect(await (await request.get("/favicon.ico")).ok()).toBeTruthy();
  await page.goto("/fr/support");
  await expect(page).toHaveTitle(/Soutenir l’aventure/);
  await page.locator(".support-page-brand").click();
  await expect(page).toHaveURL(/\/fr#home$/);
});
