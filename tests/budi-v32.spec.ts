import { expect, test } from "@playwright/test";
const baseURL = process.env.BUDI_TEST_BASE || "http://127.0.0.1:3000";
test.use({ baseURL, launchOptions: { executablePath: process.env.BUDI_TEST_CHROMIUM }, reducedMotion: "reduce" });

test("bookmark never scrolls until requested, and then moves focus", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("budi:bookmark:v1", "skills"));
  await page.goto("/en");
  const prompt = page.getByRole("complementary", { name: "BUDI Bookmark" });
  await expect(prompt).toBeVisible();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await prompt.getByRole("button", { name: "Continue exploring" }).click();
  await expect(page).toHaveURL(/#skills$/);
  await expect(page.locator("#skills")).toBeFocused();
});

test("surprise selects a visible destination and updates focus", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: "Surprise Me" }).click();
  await expect(page).toHaveURL(/#(?:about|my-setup|budi-code|projects|skills|services|certificates)$/);
  const hash = new URL(page.url()).hash;
  await expect(page.locator(hash)).toBeFocused();
});

test("visitor greeting and owner clock are separate; verse and prayer both render", async ({ browser }) => {
  const fixed = new Date("2026-12-14T22:00:00Z");
  const context = await browser.newContext({ baseURL, timezoneId: "America/New_York", locale: "ar-EG", reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    await page.clock.setFixedTime(fixed);
    await page.goto("/en");
    await expect(page.locator(".hero-smart-greeting")).toHaveText("مساء الخير.");
    await expect(page.locator("#cairo-clock time")).toHaveText("00:00");
    await expect(page.locator("#footer blockquote[lang=ar]")).toHaveText("﴿ وَأَنْ لَيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ ﴾");
    await expect(page.locator("#father-prayer")).toHaveCount(1);
  } finally { await context.close(); }
});

for (const width of [390, 1440]) {
  test(`principle cards connect and respect motion preferences at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/en#budi-code");
    const section = page.locator("#budi-code");
    const cards = section.locator("ol > li");
    await expect(cards).toHaveCount(5);
    await expect(section).toHaveAttribute("data-in-view", "");
    const connectors = await cards.evaluateAll(elements => elements.map(element => {
      const style = getComputedStyle(element, "::after");
      return [style.content, style.width, style.height, style.animationName];
    }));
    for (const [content, connectorWidth, height, animation] of connectors.slice(0, 4)) {
      expect(content).toBe('""');
      expect(parseFloat(width === 390 ? height : connectorWidth) > 2 || parseFloat(height) > 2).toBe(true);
      expect(animation).toBe("code-wire-light");
    }
    expect(connectors[4][0]).toBe("none");
    const phrase = cards.getByRole("heading", { name: "Build with purpose." });
    await expect(phrase).toHaveCSS("animation-name", "code-phrase-light");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await cards.first().evaluate(element => getComputedStyle(element, "::after").animationName)).toBe("none");
    await expect(phrase).not.toHaveCSS("text-shadow", "none");
    await expect(phrase).toHaveCSS("animation-name", "none");
  });
}

test("private gallery uses thumbnails and opens the full image in a keyboard lightbox", async ({ page }) => {
  test.skip(process.env.BUDI_EXPECT_MEMORY_PREVIEW !== "1", "Private preview only.");
  await page.goto("/en#life-in-frames");
  const gallery = page.locator("#life-in-frames");
  await expect(gallery.getByText("Private preview")).toBeVisible();
  await expect(gallery.getByRole("button", { name: "Pause" })).toHaveCount(0);
  const first = gallery.getByRole("button", { name: /View photo/ }).first();
  const image = first.locator("img");
  await expect(image).toHaveAttribute("src", /-thumb$/);
  await first.click();
  const dialog = page.getByRole("dialog", { name: "View photo" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("img")).toHaveAttribute("src", /cafe-reflection-full$/);
  await page.keyboard.press("ArrowRight");
  await expect(dialog.locator("img")).toHaveAttribute("src", /under-streetlights-full$/);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(first).toBeFocused();
});

test("private gallery has an explicit pause and play control", async ({ page }) => {
  test.skip(process.env.BUDI_EXPECT_MEMORY_PREVIEW !== "1", "Private preview only.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en#life-in-frames");
  const gallery = page.locator("#life-in-frames");
  const rail = gallery.locator(".life-in-frames-rail");
  await expect.poll(() => rail.evaluate(element => element.scrollLeft), { timeout: 12000 }).toBeGreaterThan(0);
  await gallery.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(gallery.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  await rail.scrollIntoViewIfNeeded();
  await rail.evaluate(element => { element.scrollLeft = 0; });
  const frame = (await rail.boundingBox())!;
  await page.mouse.move(frame.x + frame.width * 0.6, frame.y + frame.height / 2);
  await page.mouse.down();
  await page.mouse.move(frame.x + frame.width * 0.6 - 100, frame.y + frame.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect.poll(() => rail.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  await gallery.getByRole("button", { name: "Play", exact: true }).click();
  await expect(gallery.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
});

test("the paused photo strip is absent and its private images are unavailable", async ({ page, request }) => {
  test.skip(process.env.BUDI_EXPECT_MEMORY_PREVIEW === "1", "Run with the strip paused.");
  await page.addInitScript(() => localStorage.setItem("budi:bookmark:v1", "life-in-frames"));
  await page.goto("/en");
  await expect(page.locator("#life-in-frames")).toHaveCount(0);
  await expect(page.getByRole("complementary", { name: "BUDI Bookmark" })).toHaveCount(0);
  for (const size of ["thumb", "full"]) {
    expect((await request.get(`/api/memory-preview/cafe-reflection-${size}`)).status()).toBe(404);
  }
});
