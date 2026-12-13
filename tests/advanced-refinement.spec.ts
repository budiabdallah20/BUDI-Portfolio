import { expect, test } from "@playwright/test";

test.use({
  baseURL: process.env.BUDI_TEST_BASE ?? "https://localhost:8443",
  ignoreHTTPSErrors: true,
  launchOptions: { executablePath: process.env.BUDI_TEST_CHROMIUM },
});

const chapters = ["home", "about", "services", "projects", "skills", "certificates", "contact", "support", "footer"];
const allChapters = ["home", "about", "my-setup", "budi-code", "services", "projects", "skills", "certificates", "contact", "support", "father-prayer", "footer"];

test("the unqualified homepage mounts every chapter and scrolls in both directions", async ({ page }) => {
  test.setTimeout(75000);
  for (const [index, width] of [1440, 1024, 768].entries()) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(index ? "/en#projects" : "/en");
    await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 20000 });
    await expect(page.locator("main section[id], footer[id]").evaluateAll(nodes => nodes.map(node => node.id))).resolves.toEqual(allChapters);
    await page.mouse.move(width / 2, 700);
    const steps = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight / 940) + 3);
    for (let i = 0; i < steps; i++) await page.mouse.wheel(0, 940);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY)).toBeLessThan(4);
    for (let i = 0; i < steps; i++) await page.mouse.wheel(0, -940);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(4);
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

test("chapter numerals, lime navigation, services and skill proof remain usable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  const backdrop = page.locator(".section-index-backdrop");
  await expect(backdrop).toHaveCount(7);
  await expect(backdrop.allTextContents()).resolves.toEqual(["02", "03", "04", "05", "06", "07", "08"]);
  await expect(page.locator(".cinema-eyebrow").filter({ hasText: /^0[2-8] \/ / })).toHaveCount(0);
  await expect(page.locator("#home .section-index-backdrop, #footer .section-index-backdrop")).toHaveCount(0);
  await expect(page.locator(".cinema-desktop a").first()).toHaveCSS("color", "rgb(230, 255, 157)");
  for (const id of chapters.slice(0, 7)) {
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
  const empty = page.locator("#skills [data-skill-card]").filter({ has: page.getByText("00 projects", { exact: true }) }).first();
  await empty.click();
  await expect(page.getByText("No documented projects for this skill.")).toBeVisible();
  await page.keyboard.press("Escape");
  const nextSkill = page.locator("#skills [data-skill-card]").filter({ has: page.getByText("Next.js", { exact: true }) });
  await skill.hover();
  const glow = await skill.evaluate(node => getComputedStyle(node).boxShadow);
  await nextSkill.hover();
  expect(await skill.evaluate(node => getComputedStyle(node).boxShadow)).not.toBe(glow);
  expect(await nextSkill.evaluate(node => getComputedStyle(node).boxShadow)).toContain("20px");
  await expect(page.locator(".cinema-page svg[class*='lucide-arrow'], .cinema-page svg.lucide-external-link")).toHaveCount(0);
});

test("support switches details, copies an available destination and clears feedback", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en#support");
  const support = page.locator("#support");
  await support.getByRole("radio", {name:"Vodafone Cash"}).check();
  const destination = support.locator(".finale-donation-details bdi");
  await expect(destination).not.toBeEmpty();
  await support.getByRole("button", {name:"Donate · copy destination"}).click();
  await expect(support.getByRole("status")).toContainText("Destination copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await destination.textContent());
  await support.getByRole("radio", {name:"InstaPay"}).check();
  await expect(support.getByRole("status")).toBeEmpty();
  await expect(support.locator(".finale-donation-details")).toHaveCount(1);
  const direct = support.getByRole("link", {name:"Donate",exact:true});
  if (await direct.count()) await expect(direct).toHaveAttribute("href", /^https:\/\/ipn\.eg\/S\//);
  else if (!await support.getByRole("button", {name:"Donate · copy destination"}).count()) {
    await expect(support.getByRole("button", {name:"Donate",exact:true})).toBeDisabled();
  }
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
