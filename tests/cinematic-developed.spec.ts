import { expect, test } from "@playwright/test";

test.use({
  baseURL: process.env.BUDI_TEST_BASE ?? "https://localhost:8443",
  ignoreHTTPSErrors: true,
  launchOptions: { executablePath: process.env.BUDI_TEST_CHROMIUM },
});

const home = "/en?sections=all";

test("new documents and both refresh modes count up and release scrolling", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error" && /hydration|did not match/i.test(message.text())) errors.push(message.text());
  });

  const loader = page.locator("[data-cinematic-loader]");
  await page.goto(home, { waitUntil: "domcontentloaded" });
  await expect(loader).toHaveAttribute("data-active", "", { timeout: 20000 });
  await expect(page.locator("[data-cinematic-page-content]")).toHaveAttribute("inert", "");
  await expect(loader.getByRole("button")).toHaveCount(0);
  const values = await loader.locator(".cinema-loader-count span").evaluate(node => new Promise<number[]>(resolve => {
    const samples = [Number(node.textContent)];
    const observer = new MutationObserver(() => {
      const amount = Number(node.textContent);
      samples.push(amount);
      if (amount === 100) {
        observer.disconnect();
        resolve(samples);
      }
    });
    if (samples[0] === 100) resolve(samples);
    else observer.observe(node, { childList: true, characterData: true, subtree: true });
  }));
  expect(values[0]).toBeLessThan(100);
  expect(values.at(-1)).toBe(100);
  expect(values.every((value, index) => index === 0 || value >= values[index - 1])).toBe(true);
  await expect(loader).toBeHidden();
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entrance", "true");
  await expect(page.getByRole("heading", { level: 1, name: "Mohamed Abdallah" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(loader).toHaveAttribute("data-phase", "counting", { timeout: 20000 });
  await expect(loader).toBeHidden({ timeout: 7000 });
  const hard = await page.context().newCDPSession(page);
  await hard.send("Page.reload", { ignoreCache: true });
  await expect(loader).toHaveAttribute("data-phase", "counting", { timeout: 22000 });
  await expect(loader).toBeHidden({ timeout: 7000 });
  expect(errors).toEqual([]);
});

test("reduced motion and the original portrait fallback release the page", async ({ page }) => {
  await page.route("**/images/general/editorial-portrait-refined.webp", route => route.abort());
  await page.goto(home, { waitUntil: "domcontentloaded" });
  const loader = page.locator("[data-cinematic-loader]");
  await expect(loader).toHaveAttribute("data-active", "", { timeout: 20000 });
  const heading = page.getByRole("heading", { level: 1, name: "Mohamed Abdallah" });
  await expect(loader).toBeHidden();
  await expect(heading).toBeVisible();
  const portrait = page.locator(".cinema-portrait-image");
  await expect(portrait).toHaveAttribute("src", "/images/general/editorial-portrait.webp");
  await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(loader).toHaveCount(0);
  await expect(page.locator(".cinema-letter").first()).toHaveCSS("animation-name", "none");
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains("lenis"))).toBe(false);
});

test("mobile menu traps focus, closes on Escape, selection and resize", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(home);
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true");
  const trigger = page.getByRole("button", { name: "Open menu" });
  const menu = page.getByRole("dialog");
  await trigger.click();
  await expect(menu.getByRole("button", { name: "Close menu" })).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  for (let index = 0; index < 19; index++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement?.closest("dialog") !== null || document.activeElement === document.body)).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await menu.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(menu).toBeHidden();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("");
  await page.goBack();
  await expect(page).not.toHaveURL(/#projects$/);
  await trigger.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(menu).toBeHidden();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("");
});

test("six desktop links, dark preferences, locale, all socials, paired QR and CV", async ({ page, request }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {

    localStorage.setItem("budi-cinematic-appearance", "light");
  });
  await page.goto(home);
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 22000 });
  await expect(page.locator(".cinema-hero")).toHaveCSS("background-color", "rgb(8, 8, 10)");
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await expect(page.locator(".cinema-desktop > a")).toHaveCount(6);
  await expect(page.locator(".cinema-desktop > a").last()).toBeVisible();
  await expect(page.getByRole("button", { name: "Light theme" })).toHaveCount(0);
  const explore = page.getByRole("link", { name: "Explore projects" });
  await explore.scrollIntoViewIfNeeded();
  const beforeProjects = await page.evaluate(() => Math.round(window.scrollY));
  await explore.click();
  await expect.poll(() => page.locator("section#projects").evaluate(node => Math.abs(node.getBoundingClientRect().top - 80)), { timeout: 10500 }).toBeLessThanOrEqual(2);
  await expect(page.locator(".cinema-desktop a[href='#projects']")).toHaveAttribute("aria-current", "location");
  await page.goBack();
  await expect.poll(() => page.evaluate(previous => Math.abs(window.scrollY - previous), beforeProjects)).toBeLessThanOrEqual(2);
  const qr = page.locator(".cinema-utilities").getByRole("button", { name: "Portfolio QR" });
  await expect(page.locator(".cinema-utilities .cinema-cv-qr a")).toHaveAttribute("href", "/documents/cv.html");
  await qr.click();
  const qrDialog = page.getByRole("dialog", { name: "Portfolio QR" });
  await expect(qrDialog.getByRole("img")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(qrDialog).toBeHidden();
  await expect(qr).toBeFocused();
  const socials = page.getByRole("navigation", { name: "Social links" });
  await expect(socials.getByRole("link")).toHaveCount(9);
  await expect(socials.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/budiabdallah20");
  await expect(socials.getByRole("link", { name: "Gmail" })).toHaveAttribute("href", /^mailto:/);
  await expect(socials.getByRole("link", { name: "YouTube" })).toBeVisible();
  expect((await request.get("/documents/cv.html")).ok()).toBe(true);
  expect((await request.get("/brand/budi-portfolio-qr.png")).ok()).toBe(true);
  const documentStart = await page.evaluate(() => performance.timeOrigin);
  await page.getByLabel(/Choose language/).click();
  await page.getByRole("button", { name: "Français" }).click();
  await expect(page).toHaveURL(/\/fr\?sections=all$/);
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 20000 });
  await expect(page.getByRole("link", { name: "Explorer les projets" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  expect(await page.evaluate(() => performance.timeOrigin)).toBeGreaterThan(documentStart);
  await expect(page.locator(".cinema-about-counters")).toContainText("Jours vécus");
  await expect(page.locator("[data-cinematic-loader]")).toHaveCount(0);
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 22000 });
  await expect(page.locator(".cinema-hero")).toHaveCSS("background-color", "rgb(8, 8, 10)");
  await page.goto("/ar");
  await expect(page).toHaveURL(/\/en$/);
});
test("name, portrait and controls fit the responsive grid", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr?sections=all");
  for (const [width, height] of [[320, 640], [360, 800], [390, 844], [430, 932], [640, 900], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 1080], [2560, 1080], [740, 360], [720, 450]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.locator(".cinema-hero").evaluate(root => {
      const viewport = document.documentElement.clientWidth;
      const scene = root.getBoundingClientRect();
      const lines = root.querySelectorAll(".cinema-name-line");
      const fits = [...lines].every(line => {
        const rect = line.getBoundingClientRect();
        return rect.left >= -1 && rect.right <= viewport + 1 && line.scrollWidth <= line.clientWidth + 1;
      });
      const portrait = root.querySelector(".cinema-portrait")!.getBoundingClientRect();
      return fits && Math.abs(portrait.x + portrait.width / 2 - (scene.left + scene.width / 2)) <= Math.max(2, portrait.width * .025) && document.documentElement.scrollWidth <= viewport;
    }), { message: `composition at ${width}×${height}` }).toBe(true);
  }
  await page.evaluate(() => { document.documentElement.dir = "rtl"; });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("link", { name: "Explorer les projets" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("the loader releases on time when hero media is slow", async ({ page }) => {
  let releaseImage = () => {};
  const holdImage = new Promise<void>(resolve => { releaseImage = resolve; });
  await page.route("**/images/general/editorial-portrait-refined.webp", async route => {
    await holdImage;
    await route.continue();
  });
  try {
    await page.goto(home, { waitUntil: "domcontentloaded" });
    await expect(page.locator("[data-cinematic-loader]")).toHaveAttribute("data-active", "");
    await expect(page.locator("[data-cinematic-loader]")).toBeHidden({ timeout: 8000 });
    await expect(page.getByRole("link", { name: "Explore projects" })).toBeVisible();
  } finally {
    releaseImage();
  }
});

test("the server-rendered hero and anchors are visible without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({
    baseURL: process.env.BUDI_TEST_BASE ?? "https://localhost:8443", ignoreHTTPSErrors: true, javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  try {
    const page = await context.newPage();
    await page.goto(home);
    await expect(page.getByRole("heading", { level: 1, name: "Mohamed Abdallah" })).toBeVisible();
    await expect(page.locator("[data-cinematic-loader]")).toBeHidden();
    await page.getByRole("link", { name: "Explore projects" }).click();
    await expect(page).toHaveURL(/#projects$/);
  } finally {
    await context.close();
  }
});

test("About uses the academic record and three service details lead to real destinations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(home);
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true");
  const about = page.locator("#about");
  await expect(about.getByRole("heading", {name:"Suez University"})).toBeVisible();
  await expect(about.getByRole("heading", {name:"Faculty of Science"})).toBeVisible();
  await expect(about.locator(".cinema-golden-rule")).toContainText("Great software must also be safe software.");
  await expect(about.locator(".cinema-principles li")).toHaveCount(4);
  await expect(about.locator(".cinema-timeline li")).toHaveCount(4);
  await expect(about.locator(".cinema-about-portrait img")).toHaveAttribute("alt", /Mohamed Abdallah/);
  const services = page.locator("#services");
  await expect(services.locator(".cinema-service-card")).toHaveCount(3);
  for (const key of ["build", "system", "care"]) {
    const opener = services.locator("#explore-" + key);
    await opener.click();
    await expect(page.locator(`[data-service-detail="${key}"]`)).toBeVisible();
    await expect(page.locator(".cinema-service-dialog .cinema-service-process li")).toHaveCount(3);
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
  }
  const trigger = services.locator("#explore-build");
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", {name:"Scope and deliverables"})).toBeVisible();
  await expect(dialog.getByRole("button", {name:"Close service details"})).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  const project = dialog.getByRole("link", {name:"View project"});
  const projectHref = await project.getAttribute("href");
  expect(projectHref).toMatch(/^#work-/);
  await project.click();
  await expect(dialog).toBeHidden();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe(projectHref);
  expect(await page.evaluate(() => Boolean(document.getElementById(location.hash.slice(1))))).toBe(true);
  await trigger.click();
  const skill = dialog.locator(".cinema-detail-skills a").first();
  const skillHref = await skill.getAttribute("href");
  expect(skillHref).toMatch(/^#work-skill-/);
  await skill.click();
  await expect.poll(() => page.evaluate(() => location.hash)).toBe(skillHref);
  expect(await page.evaluate(() => Boolean(document.getElementById(location.hash.slice(1))))).toBe(true);
  await trigger.click();
  await dialog.getByRole("link", {name:"Discuss a project"}).click();
  await expect(page).toHaveURL(/#contact-service-build$/);
  await expect(page.locator("#contact").getByText(/Selected service/)).toBeVisible();
  await expect(page.locator("#contact").getByRole("link", {name:"Support the work"})).toHaveAttribute("href", "/en/support");
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("");
});

test("mobile QR, Services scroll and touch keep close controls within the viewport", async ({ browser }) => {
  const context = await browser.newContext({ baseURL: process.env.BUDI_TEST_BASE ?? "https://localhost:8443", ignoreHTTPSErrors: true,
    viewport: {width: 390, height: 700}, isMobile: true, hasTouch: true, reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto(home);
    await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true");
    const trigger = page.getByRole("button", {name:"Open menu"});
    await trigger.tap();
    await expect(page.locator(".cinema-menu-list a")).toHaveCount(6);
    await page.locator(".cinema-menu").getByRole("button", {name:"Portfolio QR"}).tap();
    const qr = page.getByRole("dialog", {name:"Portfolio QR"});
    await expect(qr).toBeVisible();
    await qr.getByRole("button", {name:"Close"}).tap();
    await expect(trigger).toBeFocused();
    await page.locator("#explore-system").tap();
    const details = page.locator(".cinema-service-dialog");
    const close = details.getByRole("button", {name:"Close service details"});
    await expect(close).toBeInViewport();
    await details.evaluate(node => { node.scrollTop = node.scrollHeight; });
    await expect(close).toBeInViewport();
    await close.tap();
    await expect(details).toBeHidden();
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("");
  } finally {
    await context.close();
  }
});

test("About copy action reports actual success and provides a selectable fallback", async ({page, context}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(home);
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 20000 });
  const about = page.locator("#about");
  const copy = about.getByRole("button", { name: "Copy email" });
  await copy.click();
  await expect(about.getByRole("status")).toHaveText("Email copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^[^@]+@[^@]+$/);
  await page.evaluate(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      configurable: true, value: () => Promise.reject(new DOMException("Blocked", "NotAllowedError")),
    });
  });
  await copy.click();
  await expect(about.getByRole("status")).toContainText("Email address");
  await expect(about.getByRole("status").locator("bdi")).toHaveCSS("user-select", "all");
});

test("the CSS loading timeout stays final when hydration arrives late", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  let releaseScripts!: () => void;
  const scriptsReady = new Promise<void>(resolve => { releaseScripts = resolve; });
  await page.route("**/_next/static/**", async route => {
    if (route.request().resourceType() === "script") await scriptsReady;
    await route.continue();
  });

  const loader = page.locator("[data-cinematic-loader]");
  try {
    await page.goto(home, { waitUntil: "commit" });
    await expect(loader).toHaveCSS("visibility", "visible", { timeout: 15000 });
    await expect(loader).toHaveCSS("visibility", "hidden", { timeout: 12000 });
  } finally {
    releaseScripts();
  }

  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 20000 });
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entrance", "false");
  await expect(loader).toHaveCount(0);
  await expect(page.locator("[data-cinematic-page-content]")).not.toHaveAttribute("inert");
});
