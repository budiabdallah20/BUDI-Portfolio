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
  await expect(page.locator(".signature-welcome")).toHaveCount(0);
  const brand = page.locator(".cinema-header .home-brand-link");
  await page.keyboard.press("Tab");
  await brand.focus();
  await expect(brand).toBeFocused();
  await page.locator("#about").evaluate(node => node.scrollIntoView({ behavior: "instant" }));
  await brand.press("Enter");
  await expect(page).toHaveURL(/\/fr#home$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(4);
  const prayer = page.locator("footer #father-prayer button[aria-haspopup=dialog]");
  await prayer.click();
  await expect(page.getByRole("dialog").locator("[lang=ar][dir=rtl]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(prayer).toBeFocused();
  await expect(page.locator("#about #my-setup")).toHaveCount(0);
  await expect(page.locator('link[rel="icon"][href="/icons/budi-tab.svg"]')).toHaveCount(1);
  expect(await (await request.get("/favicon.ico")).ok()).toBeTruthy();
  await page.goto("/fr/support");
  await expect(page).toHaveTitle(/Soutenir l’aventure/);
  await page.locator(".support-page-brand").click();
  await expect(page).toHaveURL(/\/fr#home$/);
});
