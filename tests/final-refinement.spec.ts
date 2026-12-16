import { expect, test } from "@playwright/test";

test.use({
  baseURL: process.env.BUDI_TEST_BASE || "https://localhost:8443",
  ignoreHTTPSErrors: true,
  launchOptions: { executablePath: process.env.BUDI_TEST_CHROMIUM },
});

test("the document stays stable during modal use, scrolling and an idle period", async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    const previous = Number(sessionStorage.getItem("budi-test-documents") || 0);
    sessionStorage.setItem("budi-test-documents", String(previous + 1));
  });
  await page.goto("/en", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 30000 });
  const opener = page.getByRole("button", { name: "Explore LAMMA" });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: /LAMMA/ });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Download App" })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "Live Demo · Coming Soon" })).toBeDisabled();
  await expect(dialog.locator(".lamma-release-state")).toHaveText("Coming Soon");
  await expect(dialog.getByText("Two teams", { exact: true })).toBeVisible();
  await expect(dialog.locator(".lamma-gallery img")).toHaveCount(9);
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await page.locator("#footer").scrollIntoViewIfNeeded();
  await page.waitForTimeout(22000);
  expect(await page.evaluate(() => sessionStorage.getItem("budi-test-documents"))).toBe("1");
  expect(errors).toEqual([]);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 30000 });
  expect(await page.evaluate(() => sessionStorage.getItem("budi-test-documents"))).toBe("2");
});

test("LAMMA and AL SHEIKH have responsive cards and case studies with upcoming demos", async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 820 });
  await page.goto("/fr");
  await expect(page.locator("#projects article[data-featured=true]")).toHaveCount(1);
  await expect(page.locator("#projects article[data-featured=true]")).toContainText("BUDI Portfolio");
  await expect(page.locator("#projects article").filter({ hasText: /Budi Dental/ })).toHaveCount(0);
  await expect(page.locator("#projects article")).toHaveCount(4);
  for (const [key, repository] of [["lamma", "lamma"], ["al-sheikh", "al-sheikh-restaurant"]]) {
    const card = page.locator(`#work-proj-${key}`);
    await expect(card.getByRole("link", { name: /Dépôt GitHub/ })).toHaveAttribute("href", `https://github.com/budiabdallah20/${repository}`);
    await expect(card.getByRole("button", { name: /Bientôt disponible/ })).toBeDisabled();
    expect((await request.get(`/fr/projects/${key}`)).status()).toBe(200);
  }
  await page.getByRole("button", { name: "Découvrir LAMMA" }).click();
  await expect(page.getByRole("button", { name: "Télécharger l’application" })).toBeDisabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await request.get("/en/projects/proj-budi-dental")).status()).toBe(404);
  expect((await request.get("/en/projects/lamma")).status()).toBe(200);
});

test("the editorial welcome is keyboard dismissible and appears once in a tab", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const close = page.getByRole("button", { name: "Dismiss welcome message" });
  await expect(close).toBeVisible();
  await close.focus();
  await page.keyboard.press("Enter");
  await expect(close).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true");
  await expect(close).toHaveCount(0);
});
