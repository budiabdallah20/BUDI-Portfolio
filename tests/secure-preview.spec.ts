import { expect, test } from "@playwright/test";

test.use({ baseURL: process.env.BUDI_TEST_BASE ?? "https://127.0.0.1:3185", reducedMotion: "reduce", locale: "en-US" });

test("welcome shows the official mark, remembers dismissal, and opens the work", async ({ page }, run) => {
  await page.goto("/en", { waitUntil: "domcontentloaded" });
  const notice = page.getByRole("complementary", { name: "Welcome to my portfolio." });
  await expect(notice.getByRole("img", { name: "BUDI" })).toBeVisible({ timeout: 15000 });
  await notice.hover();
  await expect(notice.locator(".red-welcome-brand svg path")).toHaveCSS("fill", "rgb(255, 255, 255)");
  await expect(notice).toContainText("Mohamed Abdallah");
  await expect(notice.locator(".red-welcome-timer")).toHaveCSS("animation-play-state", "paused");
  await page.screenshot({ path: run.outputPath("welcome-desktop.png"), animations: "disabled" });
  await notice.getByRole("link", { name: "See my work" }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator("#projects")).toBeFocused();
  await page.goto("/en");
  await expect(notice).toHaveCount(0);
});

test("secure preview rejects foreign origins and keeps private paths out of search", async ({ request }) => {
  const home = await request.get("/en");
  expect(home.ok()).toBeTruthy();
  expect(home.headers()["strict-transport-security"]).toContain("max-age=");
  expect(home.headers()["content-security-policy"]).toContain("script-src-attr 'none'");
  const rejected = await request.post("/api/notify/error", {
    data: null,
    headers: { Origin: "https://example.test", "Content-Type": "application/json" },
  });
  expect(rejected.status()).toBe(403);
  const malformed = await request.post("/api/notify/error", {
    data: "null",
    headers: { "Content-Type": "application/json" },
  });
  expect(malformed.status()).toBe(400);
  const exposure = await request.get("/api/content");
  expect([200, 503]).toContain(exposure.status());
  if (exposure.ok()) {
    const { settings } = await exposure.json();
    expect(settings).not.toHaveProperty("vodafoneNumber");
    expect(settings).not.toHaveProperty("instapayHandle");
  }
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/User-Agent: OAI-SearchBot/i);
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("Sitemap:");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toMatch(/<loc>https:\/\/[^/]+\/en<\/loc>/);
  expect(sitemap).not.toMatch(/<loc>[^<]+\/(?:admin|api)\b/);
});

test("existing local chat migrates to ciphertext and stays readable", async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("budi-test-history-seed")) return;
    sessionStorage.setItem("budi-test-history-seed", "1");
    localStorage.setItem("budi-ask-history-v1", JSON.stringify([{
      id: "existing-local-history",
      turns: [{ question: "Legacy chat fixture", text: "Existing answer", actions: [], language: "en" }],
    }]));
  });
  await page.goto("/en");
  await page.getByRole("button", { name: "Ask BUDI" }).click();
  const chat = page.getByRole("dialog", { name: "Ask BUDI" });
  await expect(chat.getByText("Existing answer")).toBeVisible();
  const data = await page.evaluate(() => [
    localStorage.getItem("budi-ask-history-v1"),
    localStorage.getItem("budi-ask-history-v2"),
  ]);
  expect(data[0]).toBeNull();
  expect(data[1]).toContain('"iv"');
  expect(data[1]).not.toContain("Legacy chat fixture");
});
