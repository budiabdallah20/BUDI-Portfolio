import { expect, test } from "@playwright/test";

test.use({
  baseURL: process.env.BUDI_TEST_BASE || "http://localhost:3000",
  ignoreHTTPSErrors: true,
  launchOptions: { executablePath: process.env.BUDI_TEST_CHROMIUM },
  reducedMotion: "reduce",
});

for (const width of [320, 375, 430, 768, 1024, 1440, 1920]) {
  test("Hero card and About layout fit at " + width + " px", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.setViewportSize({ width, height: 850 });
    const lang = width === 375 || width === 1024 ? "fr" : "en";
    await page.goto("/" + lang + "#budi-now", { waitUntil: "domcontentloaded" });
    await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 25000 });
    const card = page.locator("#home #budi-now");
    await expect(card).toHaveCount(1);
    await expect(card.getByRole("img", { name: "FINORA", exact: true })).toBeVisible();
    await expect(card).not.toContainText(/Suez|Faculty|Currently learning|Currently studying/i);
    await expect(card).toContainText(lang === "fr" ? "En développement" : "In development");
    const clock = page.locator("#cairo-clock time");
    await expect(clock).toHaveText(/\d{2}:\d{2}/);

    const about = page.locator("#about");
    await expect(about.locator(".about-scene-image")).toBeVisible();
    await expect(about.locator("#my-setup")).toHaveCount(0);
    await expect(about.locator(".cinema-principles h3")).toHaveText(lang === "fr" ? "Ma méthode" : "How I work");
    await expect(about.locator(".cinema-timeline ol li")).toHaveCount(4);
    const clubs = about.locator(".cinema-about-clubs");
    await expect(clubs).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator("#my-inspirations, #in-loving-memory, #pin-wall, #budi-fm, .human-signoff")).toHaveCount(0);
    const first = page.locator("#projects .human-milestone-label");
    await expect(first).toHaveCount(1);
    await expect(first.locator("xpath=ancestor::article")).toContainText("BUDI Portfolio");
    expect(errors).toEqual([]);
  });
}

test("FINORA falls back to its name and the navbar links home", async ({ page }) => {
  await page.route("**/images/personal/finora-lockup.svg", route => route.abort());
  await page.goto("/en#budi-now");
  const card = page.locator("#budi-now");
  await expect(card.getByRole("heading", { name: /FINORA/ })).toBeVisible();
  await expect(card.getByRole("img", { name: "FINORA" })).toHaveCount(0);
  await expect(page.locator(".cinema-header .cinema-brand")).toHaveAttribute("href", "#home");
});

test("the first-website milestone is documented only in the BUDI Portfolio case", async ({ page, request }) => {
  await page.goto("/en/projects/budi-portfolio");
  const milestone = page.getByRole("region", { name: "Where it all started." });
  await expect(milestone).toContainText("My first website");
  await expect(milestone.locator("time, img")).toHaveCount(0);
  const lamma = await request.get("/en/projects/lamma");
  expect(lamma.ok()).toBe(true);
  expect(await lamma.text()).not.toContain('id="milestone-website"');
});

test("removed public notes endpoints and memorial images are unavailable", async ({ request }) => {
  for (const path of ["/api/guestbook", "/api/admin/guestbook", "/images/personal/memorial/father-at-home.webp", "/images/personal/memorial/father-by-the-water.webp"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
});

test("the prayer opens on request and stays selectable if the clipboard is unavailable", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined }));
  await page.goto("/en#father-prayer");
  const trigger = page.getByRole("button", { name: "A Prayer for My Father" });
  const prayer = page.getByRole("dialog", { name: "A Prayer for My Father" });
  await expect(prayer).toBeHidden();
  await trigger.click();
  await prayer.getByRole("button", { name: "Copy the Arabic prayer" }).click();
  await expect(prayer.getByRole("status")).toContainText("You can select");
  expect(await page.evaluate(() => getSelection()?.toString())).toContain("الفردوس الأعلى");
  await page.keyboard.press("Escape");
  await expect(prayer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("the French home preserves its localized greeting with the welcome popup paused", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, locale: "ar-EG", timezoneId: "America/New_York", reducedMotion: "reduce", ignoreHTTPSErrors: true });
  try {
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date("2026-12-14T23:00:00Z"));
    await page.goto("/fr");
    await expect(page.locator(".hero-smart-greeting")).toBeVisible();
    await expect(page.locator(".signature-welcome")).toHaveCount(0);
    await page.reload();
    await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 25000 });
    await expect(page.locator(".signature-welcome")).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test("the welcome popup does not interrupt keyboard navigation", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true");
  await page.getByRole("link", { name: "Skip to content" }).focus();
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await expect(page.locator(".signature-welcome")).toHaveCount(0);
});
