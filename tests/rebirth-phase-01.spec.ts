import { expect, test } from "@playwright/test";

test.setTimeout(65_000);

test.use({ baseURL: process.env.BUDI_TEST_BASE ?? "http://localhost:3171" });

const loader = "[data-cinematic-loader]";
const entered = ".cinema-page[data-entered=true]";

test("persistent navigation, the split skill view and the streamlined footer", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en", { waitUntil: "domcontentloaded" });
  await expect(page.locator(entered)).toBeVisible({ timeout: 15_000 });
  const footer = page.locator("#footer");
  await footer.locator(".finale-footer-legal").scrollIntoViewIfNeeded();
  await expect(page.locator(".cinema-header")).toBeInViewport();
  await expect(footer.locator(".finale-footer-socials a")).toHaveCount(3);
  await expect(footer.locator(".budi-verse,.finale-footer-education")).toHaveCount(0);
  await expect(footer.locator(".finale-signed-name")).toContainText("Mohamed Abdallah");

  const skills = page.locator("#skills");
  await expect(skills.getByRole("searchbox")).toHaveCount(0);
  const opener = skills.locator("[data-skill-card]").first();
  const skillName = (await opener.textContent())?.trim() ?? "";
  await opener.click();
  await expect(page).toHaveURL(/#exhibit-/);
  await expect(skills.locator(".skill-museum-study-stage")).toContainText(skillName);
  await expect(skills.locator(".skill-museum-study-copy")).toBeVisible();
  await expect(skills.locator(".skill-museum-pager")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();

  await page.goto("/en/support");
  await expect(page.getByRole("heading", { name: "Support the journey" })).toBeVisible();
  await page.getByRole("link", { name: "Français" }).click();
  await expect(page.getByRole("heading", { name: "Soutenir l’aventure" })).toBeVisible();
});

test("the editorial story, frameless social marks and personal setup", async ({ page, context }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/en", { waitUntil: "domcontentloaded" });
  await expect(page.locator(entered)).toBeVisible({ timeout: 15_000 });

  const linkedin = page.getByRole("link", { name: "LinkedIn", exact: true }).and(page.locator(".rebirth-hero-socials a"));
  await expect(page.locator(".rebirth-hero-socials a span")).toHaveCount(8);
  await expect(linkedin.locator("span")).toHaveCSS("mask-image", /linkedin\.svg/);
  await linkedin.hover();
  await expect(linkedin).toHaveCSS("background-color", "rgb(10, 102, 194)");
  await expect(linkedin).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(linkedin).toHaveCSS("border-top-width", "0px");

  const story = page.locator("#about .about-story-scrub");
  await expect(story).toHaveAttribute("data-scrub", "");
  const revealed = story.locator("[data-lit]");
  const words = await story.locator("[data-story-word]").count();
  await story.evaluate(node => window.scrollBy({ top: node.getBoundingClientRect().top - innerHeight * .72, behavior: "instant" }));
  await expect.poll(() => revealed.count()).toBeGreaterThan(0);
  const initial = await revealed.count();
  expect(initial).toBeLessThan(words);
  await story.evaluate(node => window.scrollBy({ top: node.getBoundingClientRect().bottom, behavior: "instant" }));
  await expect(revealed).toHaveCount(words);

  const about = page.locator("#about");
  await expect(about.locator("[data-level='2']")).toBeVisible();
  await expect(about.locator("#budi-code")).toHaveCount(0);
  await expect(about.getByRole("link", { name: "View projects" })).toHaveAttribute("href", "#projects");
  await about.getByRole("button", { name: "Copy email" }).click();
  await expect(about.getByText("Email copied", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/@/);

  const services = page.locator("#services");
  const entries = services.locator(".cinema-service-entry");
  await expect(entries).toHaveCount(3);
  await entries.last().scrollIntoViewIfNeeded();
  await expect(entries.last()).toHaveAttribute("data-in-view", "");
  const method = services.locator(".service-method-timeline > li");
  await expect(method).toHaveCount(5);
  await method.last().scrollIntoViewIfNeeded();
  await expect(method.last()).toHaveAttribute("data-in-view", "");
  await expect(page.locator("#footer #my-setup")).toHaveCount(0);
  await expect(page.locator("#about #my-setup")).toHaveCount(0);
  await expect(page.locator("#about .cinema-about-clubs")).toBeVisible();
});

test("the English opening releases on timeout and replays on refresh", async ({ page }) => {
  await page.route("**/rebirth-hero-*.webp", async route => {
    await new Promise(resolve => setTimeout(resolve, 3300));
    await route.abort("failed");
  });
  await page.goto("/en", { waitUntil: "commit" });
  await page.locator(`${loader}[data-active]`).waitFor({ state: "attached", timeout: 15_000 });
  await expect(page.locator(loader)).toContainText("MOHAMED ABDALLAH");
  await expect(page.locator(loader)).toHaveAttribute("lang", "en");
  await expect(page.getByRole("progressbar", { name: "Loading portfolio" })).toBeVisible();
  await expect(page.locator(loader)).not.toContainText(/\bBUDI\b/);
  await expect(page.locator(entered)).toBeVisible({ timeout: 3500 });
  await expect(page.locator(loader)).toHaveCount(0);
  await expect(page.locator("[data-rebirth-portrait]")).toHaveAttribute("src", /editorial-portrait.webp/, { timeout: 7000 });
  await page.unrouteAll({ behavior: "wait" });
  await page.reload({ waitUntil: "commit" });
  await expect(page.locator(`${loader}[data-active]`)).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(entered)).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(loader)).toHaveCount(0);
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entrance", "true");
});

test("Tab safely bypasses the intro and exposes the skip link", async ({ page }) => {
  await page.route("**/rebirth-hero-*.webp", async route => {
    await new Promise(resolve => setTimeout(resolve, 4000));
    await route.continue();
  });
  await page.goto("/en", { waitUntil: "commit" });
  await page.locator(`${loader}[data-active]`).waitFor({ state: "attached", timeout: 15_000 });
  await page.keyboard.press("Tab");
  await expect(page.locator(loader)).toHaveCount(0);
  await expect(page.locator(".cinema-skip")).toBeFocused();
});

test("mobile navigation restores focus, follows anchors and switches to French", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en", { waitUntil: "domcontentloaded" });
  await expect(page.locator(entered)).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entrance", "false");
  const opener = page.getByRole("button", { name: "Open menu" });
  const dialog = page.locator("#cinema-mobile-menu");
  await opener.click();
  await expect(dialog.getByRole("button", { name: "Close menu" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();
  await expect(dialog).not.toBeVisible();

  await opener.click();
  await dialog.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/#about$/);
  await expect(dialog).not.toBeVisible();

  await opener.click();
  await dialog.getByRole("button", { name: "Portfolio QR" }).click();
  await expect(page.locator("#cinema-qr-dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(opener).toBeFocused();

  await opener.click();
  await dialog.getByRole("button", { name: "Français" }).click();
  await expect(page).toHaveURL(/\/fr/);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
});

const viewports = [[360, 800], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080], [844, 390], [320, 450]];

test("French layout across all required widths and orientations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/fr", { waitUntil: "domcontentloaded" });
  await expect(page.locator(entered)).toBeVisible({ timeout: 15_000 });
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    await test.step([width, height].join(" × "), async () => {
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator("main h1")).toHaveCount(1);
        await expect(page.locator("[data-rebirth-portrait]")).toHaveJSProperty("complete", true, { timeout: 10_000 });
        expect(await page.locator("[data-rebirth-portrait]").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
        await expect(page.locator(".red-hero-primary")).toHaveAttribute("href", "#projects");
        await expect(page.locator(".red-hero-primary")).toHaveText("Voir mes projets");
        await expect(page.locator(".rebirth-hero-socials a")).toHaveCount(8);
        const projects = await page.locator("#projects .work-card").count();
        await expect(page.locator(".rebirth-project-count strong")).toHaveText(new Intl.NumberFormat("fr", { minimumIntegerDigits: 2 }).format(projects));
        const geometry = await page.evaluate(() => {
          const title = document.querySelector("#hero-heading")!;
          const range = document.createRange();
          range.selectNodeContents(title);
          const rect = range.getBoundingClientRect();
          const entries = [...document.querySelectorAll("#about .cinema-timeline li")].map(node => node.getBoundingClientRect());
          const rails = [...document.querySelectorAll("[data-step-timeline]")].map(node =>
            ({ exp: node.classList.contains("exp-timeline") || node.classList.contains("svc-timeline"), children: [...node.children].map(child => ({ top: child.getBoundingClientRect().top, left: child.getBoundingClientRect().left })) }));
          const projects = document.querySelector("#work-rail")!;
          return {
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            titleFits: rect.left >= 0 && rect.right <= document.documentElement.clientWidth,
            entries: entries.map(entry => ({ x: entry.x, bottom: entry.bottom })),
            rails,
            projectOverflow: projects.scrollWidth - projects.clientWidth,
          };
        });
        expect(geometry.overflow).toBeLessThanOrEqual(1);
        expect(geometry.titleFits).toBe(true);
        expect(geometry.entries).toHaveLength(4);
        for (const rail of geometry.rails) {
          if (rail.exp) expect(rail.children[1].left).toBeCloseTo(rail.children[0].left);
          else if (width >= 1024) expect(rail.children[1].top).toBeCloseTo(rail.children[0].top);
          else expect(rail.children[1].left).toBeCloseTo(rail.children[0].left);
        }
        if (width < 768) expect(geometry.projectOverflow).toBeLessThanOrEqual(1);
        for (let index = 1; index < geometry.entries.length; index++) {
          const previous = geometry.entries[index - 1];
          const current = geometry.entries[index];
          if (width > 900) {
            expect(current.x).toBeGreaterThan(previous.x);
            expect(current.bottom).toBeLessThan(previous.bottom);
          } else {
            expect(current.x).toBeCloseTo(previous.x);
            expect(current.bottom).toBeGreaterThan(previous.bottom);
          }
        }
        await expect(page.locator("#services #about-approach")).toContainText("Ma méthode");
        await expect(page.locator("#about #about-approach")).toHaveCount(0);
    });
  }
  expect(errors).toEqual([]);
});

test("process deep link and existing Services and Work controls remain usable", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en#about-approach", { waitUntil: "domcontentloaded" });
  await expect(page.locator(entered)).toBeVisible({ timeout: 15_000 });
  await expect(page.locator("#services #about-approach")).toBeInViewport();
  await expect(page.locator('.cinema-desktop a[href="#services"]')).toHaveAttribute("aria-current", "location");
  await page.locator("#explore-build").click();
  await expect(page.locator("#cinema-service-dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#explore-build")).toBeFocused();
  const filters = page.locator(".work-filters button");
  if (await filters.count() > 1) {
    await filters.nth(1).click();
    await expect(filters.nth(1)).toHaveAttribute("aria-pressed", "true");
    await filters.first().click();
    await expect(filters.first()).toHaveAttribute("aria-pressed", "true");
  }
  const rail = page.locator("#projects #work-rail");
  const nextProjects = page.getByRole("button", { name: "Next projects" });
  if (await nextProjects.count()) {
    await nextProjects.click();
    await expect.poll(() => rail.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  }
});

test("changing language replays the opening with the anchor retained", async ({ page }) => {
  await page.addInitScript(() => {
    const seen = new MutationObserver(() => {
      if (!document.querySelector('[data-cinematic-loader][data-active]')) return;
      document.documentElement.dataset.testIntro = "shown";
      seen.disconnect();
    });
    seen.observe(document, { subtree: true, attributes: true, childList: true });
  });
  await page.goto("/en#about", { waitUntil: "domcontentloaded" });
  await expect(page.locator(entered)).toBeVisible({ timeout: 15_000 });
  await page.locator("html").evaluate(el => el.setAttribute("data-test-old-document", "yes"));
  await page.locator(".cinema-language summary").click();
  await page.getByRole("button", { name: "Français", exact: true }).click();
  await expect(page).toHaveURL(/\/fr#about$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(page.locator("html")).not.toHaveAttribute("data-test-old-document", "yes");
  await expect(page.locator(entered)).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-test-intro", "shown");
});

test("the opening holds before the reveal and the portrait light follows the mouse", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    let shown: number | undefined;
    const observer = new MutationObserver(records => {
      for (const record of records) {
        if (!(record.target instanceof HTMLElement) || !record.target.matches("[data-cinematic-loader]")) continue;
        if (record.target.dataset.phase === "waiting") shown ??= performance.now();
        if (record.target.dataset.phase === "exiting" && shown !== undefined) {
          document.documentElement.dataset.introHold = String(performance.now() - shown);
          observer.disconnect();
          return;
        }
      }
    });
    observer.observe(document, { subtree: true, attributes: true, attributeFilter: ["data-phase"] });
  });

  await page.goto("/en", { waitUntil: "commit" });
  await expect(page.locator(loader)).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(entered)).toBeVisible({ timeout: 15_000 });
  expect(Number(await page.locator("html").getAttribute("data-intro-hold"))).toBeGreaterThanOrEqual(520);

  const stage = page.locator(".red-hero-inner");
  const picture = page.locator("[data-rebirth-portrait]");
  const bounds = await picture.boundingBox();
  if (!bounds) throw new Error("The hero portrait did not render");
  const light = page.locator(".rebirth-portrait-light");
  await expect(light).toHaveCSS("opacity", "0.38");
  const y = bounds.y + bounds.height * .24;
  await page.mouse.move(bounds.x + bounds.width * .35, y);
  await expect(stage).toHaveAttribute("data-spotlight", "");
  await expect(light).toHaveCSS("opacity", "1");
  const x = await stage.evaluate(element => element.style.getPropertyValue("--light-x"));
  await page.mouse.move(bounds.x + bounds.width * .65, y);
  await expect.poll(() => stage.evaluate(element => element.style.getPropertyValue("--light-x"))).not.toBe(x);
  await page.mouse.move(10, 10);
  await expect(stage).not.toHaveAttribute("data-spotlight");
});

test("the opening counter reaches 100 before the two curtains part", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const values: number[] = [];
    const observer = new MutationObserver(() => {
      const overlay = document.querySelector<HTMLElement>("[data-cinematic-loader]");
      const value = overlay?.querySelector("[role='progressbar']")?.getAttribute("aria-valuenow");
      if (value != null && Number(value) !== values.at(-1)) values.push(Number(value));
      if (overlay?.dataset.phase === "exiting") {
        document.documentElement.dataset.introValues = JSON.stringify(values);
        observer.disconnect();
        const sampleSplit = () => {
          const left = overlay.querySelector(".rebirth-mark-left");
          const right = overlay.querySelector(".rebirth-mark-right");
          if (!overlay.isConnected || !left || !right) return;
          const leftX = new DOMMatrix(getComputedStyle(left).transform).m41;
          const rightX = new DOMMatrix(getComputedStyle(right).transform).m41;
          if (leftX < 0 && rightX > 0) document.documentElement.dataset.introSplit = "true";
          else requestAnimationFrame(sampleSplit);
        };
        requestAnimationFrame(sampleSplit);
      }
    });
    observer.observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-phase", "aria-valuenow"] });
  });

  await page.goto("/en", { waitUntil: "commit" });
  await expect(page.locator(loader)).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(entered)).toBeVisible({ timeout: 15_000 });
  const values: number[] = JSON.parse(await page.locator("html").getAttribute("data-intro-values") ?? "[]");
  expect(values[0]).toBe(0);
  expect(values.at(-1)).toBe(100);
  expect(values.some(value => value > 25 && value < 75)).toBe(true);
  expect(values.every((value, index) => index === 0 || value > values[index - 1])).toBe(true);
  await expect(page.locator("html")).toHaveAttribute("data-intro-split", "true");
});
