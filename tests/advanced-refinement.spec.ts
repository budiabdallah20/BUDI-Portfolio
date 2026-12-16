import { expect, test } from "@playwright/test";

test.use({
  baseURL: process.env.BUDI_TEST_BASE ?? "https://localhost:8443",
  ignoreHTTPSErrors: true,
  launchOptions: { executablePath: process.env.BUDI_TEST_CHROMIUM },
});

const chapters = ["home", "about", "services", "projects", "skills", "contact"];
const allChapters = ["home", "about", "my-setup", "budi-code", "services", "projects", "skills", "contact", "support", "footer", "father-prayer"];

test("the unqualified homepage mounts every chapter and supports native wheel and keyboard scrolling", async ({ page }) => {
  test.setTimeout(75000);
  for (const [index, width] of [1440, 1024, 768].entries()) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(index ? "/en#projects" : "/en");
    await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 20000 });
    await expect(page.locator("main section[id], footer[id], footer #father-prayer").evaluateAll(nodes => nodes.map(node => node.id))).resolves.toEqual(allChapters);
    if (index) {
      await expect.poll(() => page.locator("#projects").evaluate(section => {
        const headerBottom = document.querySelector(".cinema-header")!.getBoundingClientRect().bottom;
        return Math.abs(section.getBoundingClientRect().top - headerBottom);
      })).toBeLessThan(4);
    }
    await page.locator(".cinema-header-inner .cinema-brand").focus();
    await page.mouse.move(10, 700);
    const scrollPosition = () => page.evaluate(() => scrollY);
    await page.keyboard.press("Home");
    await expect.poll(scrollPosition).toBeLessThan(4);
    await page.mouse.wheel(0, 940);
    await expect.poll(scrollPosition).toBeGreaterThan(100);
    await page.keyboard.press("End");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY)).toBeLessThan(4);
    const bottom = await scrollPosition();
    await page.mouse.wheel(0, -940);
    await expect.poll(scrollPosition).toBeLessThan(bottom - 100);
    await page.keyboard.press("Home");
    await expect.poll(scrollPosition).toBeLessThan(4);
  }
});

test("mobile modal dismissal and resize leave all chapters reachable on the plain route", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr#services");
  const details = page.locator("#explore-system");
  for (let i = 0; i < 2; i++) {
    await details.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const beforeClose = await page.evaluate(() => scrollY);
    await page.keyboard.press("Escape");
    await expect(details).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(beforeClose);
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("");
  }
  await page.setViewportSize({ width: 820, height: 375 });
  await page.locator("body").press("End");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY)).toBeLessThan(4);
  await expect(page.locator("#footer")).toBeInViewport();
  await page.reload();
  await expect(page.locator("#skills")).toBeAttached();
});

test("the authentic loader mark is centered independently of its counter", async ({ page }) => {
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/en", { waitUntil: "domcontentloaded" });
    const loader = page.locator("[data-cinematic-loader]");
    await expect(loader).toHaveAttribute("data-active", "", { timeout: 15000 });
    const brand = loader.locator(".cinema-loader-brand > span");
    const alignment = await brand.evaluate(mark => {
      const rect = mark.getBoundingClientRect();
      return { x: Math.abs(rect.x + rect.width / 2 - innerWidth / 2), y: Math.abs(rect.y + rect.height / 2 - innerHeight / 2) };
    });
    expect(alignment.x).toBeLessThan(2);
    expect(alignment.y).toBeLessThan(2);
    await expect(brand).toHaveCSS("animation-name", "cinema-loader-zoom");
    await expect(loader.getByRole("button")).toHaveCount(0);
    await expect(loader).toHaveCount(0, { timeout: 8000 });
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("");
  }
});

test("chapter numerals, active navigation, services and skill proof remain usable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const backdrop = page.locator(".section-index-backdrop");
  await expect(backdrop).toHaveCount(5);
  await expect(backdrop.allTextContents()).resolves.toEqual(["02", "03", "04", "05", "06"]);
  await expect(page.locator(".cinema-eyebrow").filter({ hasText: /^0[2-8] \/ / })).toHaveCount(0);
  await expect(page.locator("#home .section-index-backdrop, #footer .section-index-backdrop")).toHaveCount(0);
  await expect(page.locator(".cinema-desktop a").first()).toHaveCSS("color", "rgb(255, 147, 71)");
  for (const id of chapters) {
    const link = page.locator('.cinema-desktop a[href="#' + id + '"]');
    await link.click();
    await expect(link).toHaveAttribute("aria-current", "location");
  }
  await expect(page.getByRole("heading", {name:"My story"})).toBeVisible();
  await page.locator("#explore-system").click();
  const service = page.getByRole("dialog");
  await expect(service.locator(".cinema-detail-skills img[src*='nodejs']")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#explore-system")).toBeFocused();

  const skill = page.locator("#skills [data-skill-card]").filter({ has: page.getByText("React", { exact: true }) });
  const metric = await skill.locator(".proof-skill-use").textContent();
  await skill.click();
  const details = page.getByRole("dialog", { name: "React" });
  await expect(details.locator(".proof-skill-use")).toHaveText(metric!);
  await expect(details.locator(".proof-related > li")).toHaveCount(Number.parseInt(metric!, 10));
  await expect(details.getByText("How I used this skill").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(skill).toBeFocused();
  const empty = page.locator("#skills [data-skill-card]").filter({ hasNot: page.locator(".proof-skill-use") }).first();
  await empty.click();
  await expect(page.getByText("No documented projects for this skill.")).toBeVisible();
  await page.keyboard.press("Escape");
  const nextSkill = page.locator("#skills [data-skill-card]").filter({ has: page.getByText("Next.js", { exact: true }) });
  await skill.hover();
  await expect.poll(() => skill.evaluate(node => getComputedStyle(node, "::before").opacity)).toBe("0.55");
  await expect(nextSkill.locator(".proof-skill-logo")).toHaveCSS("opacity", "0.58");
  await expect(nextSkill.locator("strong")).toHaveCSS("opacity", "1");
  await nextSkill.hover();
  await expect.poll(() => nextSkill.evaluate(node => getComputedStyle(node, "::before").opacity)).toBe("0.55");
  await expect(skill.locator(".proof-skill-logo")).toHaveCSS("opacity", "0.58");
  await expect(page.locator(":is(.cinema-hero, .cinema-header) :is(svg[class*='lucide-arrow'], svg.lucide-external-link):not(.home-brand-arrow)")).toHaveCount(0);
});

test("the compact support card opens the localized payment page with safe copy actions", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en#support");
  const entry = page.locator("#support");
  await expect(page.locator(".finale-donation-card")).toHaveCount(0);
  await entry.getByRole("link", {name:"View ways to support"}).click();
  await expect(page).toHaveURL(/\/en\/support$/);
  const support = page.locator(".support-methods");
  await expect(support.getByRole("article")).toHaveCount(3);
  await expect(support.locator(".support-counter")).toHaveCount(0);
  const vodafone = support.getByRole("article", {name:"Vodafone Cash"});
  const copy = vodafone.getByRole("button", {name:"Copy · Vodafone Cash"});
  if (await copy.isEnabled()) {
    await copy.click();
    await expect(vodafone.getByRole("status")).toHaveText("Payment details copied.");
    const account = vodafone.locator(".finale-transfer-details bdi");
    expect(await page.evaluate(() => navigator.clipboard.readText()) === await account.textContent()).toBe(true);
  } else {
    await expect(vodafone.getByRole("button", {name:"Open payment provider"})).toBeDisabled();
  }
  await page.getByRole("link", {name:"Français"}).click();
  await expect(page).toHaveURL(/\/fr\/support$/, { timeout: 20000 });
  await expect(page.getByRole("heading", {name:"Moyens de paiement"})).toBeVisible();
});

test("native touch gestures go beyond Projects on a narrow viewport", async ({ browser }) => {
  const context = await browser.newContext({ viewport: {width:375,height:820}, isMobile:true, hasTouch:true, ignoreHTTPSErrors:true, reducedMotion:"reduce" });
  try {
    const page = await context.newPage();
    await page.goto((process.env.BUDI_TEST_BASE ?? "https://localhost:8443") + "/en#projects");
    await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true");
    const client = await context.newCDPSession(page);
    const start = await page.evaluate(() => scrollY);
    for (let gesture = 0; gesture < 10; gesture++) {
      await client.send("Input.dispatchTouchEvent", { type:"touchStart", touchPoints:[{x:170,y:720}] });
      for (const y of [640,570,500,420,350,250,160,80]) {
        await client.send("Input.dispatchTouchEvent", { type:"touchMove", touchPoints:[{x:170,y}] });
      }
      await client.send("Input.dispatchTouchEvent", { type:"touchEnd", touchPoints:[] });
    }
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(start + 1800);
    await expect(page.locator("#footer")).toBeAttached();
  } finally {
    await context.close();
  }
});
