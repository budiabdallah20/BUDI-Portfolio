import { expect, test } from "@playwright/test";

test.use({ baseURL: process.env.BUDI_TEST_BASE ?? "http://127.0.0.1:3063" });
test.setTimeout(90_000);
const ready = (page: import("@playwright/test").Page) =>
  page.locator('.cinema-page[data-entered="true"]').waitFor({ timeout: 30_000 });

test("the portrait introduces one identity and the short signature keeps native navigation", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await ready(page);
  const hero = page.locator(".red-hero");
  const signature = page.locator("#signature");
  await expect(hero.getByRole("heading", { level: 1, name: "Mohamed Abdallah" })).toBeVisible();
  await expect(hero.locator(".red-hero-portrait img")).toHaveJSProperty("complete", true);
  await expect(hero.locator(".red-hero-portrait img")).toHaveJSProperty("naturalWidth", 520);
  await expect(hero.getByRole("button", { name: /3D preview/i })).toHaveCount(0);
  await expect(hero.locator("canvas")).toHaveCount(0);
  await expect(hero.getByRole("link", { name: "Get in touch" })).toHaveAttribute("href", "#contact");
  await hero.getByRole("link", { name: "Meet the person behind BUDI" }).click();
  await expect(page).toHaveURL(/#signature$/);
  await expect(signature).toBeFocused();
  await expect(signature).toBeInViewport();
  expect((await signature.boundingBox())?.height).toBeLessThan(400);

  await page.locator(".cinema-header-inner .home-brand-link").click();
  await expect(page).toHaveURL(/#home$/);
  await expect(hero.getByRole("heading", { level: 1 })).toBeInViewport();
  await hero.getByRole("link", { name: "Explore projects" }).click();
  await expect(page).toHaveURL(/#projects$/);
  await page.goBack();
  await expect(page).toHaveURL(/#home$/);
});

test("French mobile loads its original portrait, preserves direct About and restores QR focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr#about");
  await ready(page);
  await expect(page.locator("#about")).toBeInViewport();
  await expect.poll(() => page.locator(".red-hero-portrait img").evaluate((img: HTMLImageElement) => img.currentSrc))
    .toMatch(/\/images\/general\/living-hero-photo-360\.webp$/);
  const menu = page.getByRole("button", { name: "Ouvrir le menu" });
  await menu.click();
  const dialog = page.getByRole("dialog", { name: "Navigation principale" });
  await expect(dialog.locator('a[href="#about"]')).toHaveAttribute("aria-current", "location");
  await expect(dialog.getByRole("button", { name: "Français" })).toHaveAttribute("aria-current", "true");
  await expect(dialog.getByRole("link", { name: "Consulter le CV" })).toBeVisible();
  await dialog.getByRole("button", { name: "Code QR du portfolio" }).click();
  await expect(page.getByRole("dialog", { name: "Code QR du portfolio" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
});

test("the new welcome opens a real section instead of restoring a saved chapter", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("budi:bookmark:v1", "projects"));
  await page.goto("/en");
  await ready(page);
  const welcome = page.locator(".red-welcome");
  await expect(welcome.getByText("Welcome to my portfolio.")).toBeVisible();
  await expect(welcome.getByRole("button", { name: "Listen to the welcome" })).toBeVisible();
  await welcome.getByRole("link", { name: "See my work" }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator("#projects")).toBeFocused();
  await expect(welcome).toHaveCount(0);
});

test("dismissal and blocked storage leave the new greeting usable", async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("budi:bookmark:v1", "about"));
  await page.goto("/en");
  await ready(page);
  await page.getByRole("button", { name: "Dismiss" }).click();
  await expect(page.locator(".red-welcome")).toHaveCount(0);
  await expect(page.locator(".red-hero-primary")).toBeFocused();

  const secondPage = await context.newPage();
  await secondPage.emulateMedia({ reducedMotion: "reduce" });
  await secondPage.addInitScript(() => Object.defineProperty(window, "sessionStorage", {
    configurable: true, get: () => { throw new Error("Storage not available"); },
  }));
  await secondPage.goto("/en");
  await ready(secondPage);
  await expect(secondPage.locator(".red-welcome")).toBeVisible();
});

test("entry fails open, repeats without a curtain, and uses an authentic fallback when the portrait fails", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route("**/images/general/living-hero-photo.webp", route => route.abort());
  await page.goto("/en");
  await ready(page);
  await expect(page.locator("[data-cinematic-loader]")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Explore projects" })).toBeVisible();
  await expect(page.locator(".red-hero-portrait img")).toHaveAttribute("src", /editorial-portrait-refined\.webp/);
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("budi:aperture:v1"))).toBe("1");
  await page.reload();
  await ready(page);
  await expect(page.locator("[data-cinematic-loader]")).toHaveCount(0);
  await expect(page.locator(".red-hero")).toBeVisible();
});
