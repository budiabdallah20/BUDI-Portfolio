import { expect, test } from "@playwright/test";

test.use({ baseURL:process.env.BUDI_TEST_BASE ?? "https://127.0.0.1:3185" });
test.setTimeout(60_000);

for (const width of [1440,390]) {
  test(`vertical scrolling brings a complete project card into view at ${width}px`, async ({ page }, run) => {
    await page.setViewportSize({ width,height:900 });
    await page.goto("/en#projects",{ waitUntil:"domcontentloaded" });
    const section = page.locator("#projects");
    const rail = section.locator(".workx-track");
    await expect(section).toHaveAttribute("data-scroll-drive","true",{ timeout:20_000 });
    await expect(rail.locator(".workx-card")).toHaveCount(4);
    const readRail = () => rail.evaluate(element => ({
      y: window.scrollY, x: element.scrollLeft, scrollHeight: element.scrollHeight, height: element.clientHeight,
      top: element.getBoundingClientRect().top,
      bounds: [...element.querySelectorAll(".workx-card")].map(card => card.getBoundingClientRect().toJSON()),
    }));
    const before = await readRail();
    const bounds = (await rail.boundingBox())!;
    await page.mouse.move(bounds.x + 40, bounds.y + 25);
    await page.mouse.wheel(0,680);
    try {
      await expect.poll(() => rail.evaluate(element => element.scrollLeft),{timeout:10_000}).toBeGreaterThan(1);
    } catch (error) {
      await run.attach("rail-geometry", { contentType: "application/json", body: JSON.stringify({ before, after: await readRail() }) });
      throw error;
    }
    await expect.poll(() => rail.evaluate(element => {
      const viewport = element.getBoundingClientRect();
      return [...element.querySelectorAll(".workx-card")].some(card => {
        const bounds = card.getBoundingClientRect();
        return bounds.left >= viewport.left - 2 && bounds.right <= viewport.right + 2
          && bounds.top >= 0 && bounds.bottom <= window.innerHeight + 1;
      });
    }),{timeout:10_000}).toBe(true);
    await expect(section.locator(".workx-controls")).toHaveCount(0);
  });
}

test("the BUDI case study links to the current build and shows the newer gallery",async ({ page }) => {
  await page.goto("/en/projects/budi-portfolio",{ waitUntil:"domcontentloaded" });
  await expect(page.getByRole("heading",{name:"BUDI Portfolio"})).toBeVisible();
  await expect(page.locator(".case-intro").getByRole("link",{name:/Live Demo.*BUDI Portfolio/})).toHaveAttribute("href","/en");
  await expect(page.getByRole("button",{name:"Ask BUDI with project links"})).toBeVisible();
  await expect(page.getByRole("link",{name:"Quality Proof"})).toHaveAttribute("href","/en/quality");
});

test("the achievements timeline keeps the medal and university marks without football photos", async ({ page }) => {
  await page.goto("/en#milestones",{ waitUntil:"domcontentloaded" });
  await expect(page.locator("#milestones .milestone-timeline-index")).toHaveText(["01","02","03","01","02","03"]);
  const award = page.locator("[data-milestone-highlight=science-football-level-two]");
  await expect(award.getByRole("img",{name:"Gold medal"})).toBeVisible();
  await expect(award.locator("img")).toHaveCount(2);
  await expect(award.getByRole("img",{name:"Suez University"})).toBeVisible();
  await expect(award.getByRole("img",{name:"Faculty of Science"})).toBeVisible();
});
