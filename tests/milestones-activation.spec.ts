import { expect, test } from "@playwright/test";

test.use({ baseURL:process.env.BUDI_TEST_BASE ?? "https://127.0.0.1:3185", reducedMotion:"reduce" });
test.setTimeout(80_000);

test("medals, approved event marks and honest learning states render on desktop and mobile", async ({ page }, info) => {
  const pageErrors: string[] = [];
  page.on("pageerror",error=>pageErrors.push(error.message));
  const capture = { fullPage:true, animations:"disabled", style:"nextjs-portal { visibility: hidden !important; }" } as const;
  await page.setViewportSize({ width:1440, height:950 });
  await page.goto("/en/milestones");
  await expect(page.locator(".milestone-medals dd")).toHaveText(["03","01","04"]);
  await expect(page.locator(".milestone-results tbody tr")).toHaveCount(4);
  await expect(page.locator(".milestone-results tbody tr time")).toHaveCount(0);
  const featured = page.locator("#green-ai-hackathon");
  await expect(featured).toContainText("Featured event");
  await expect(featured.locator("time")).toHaveText(/20\s*–\s*22 October 2026/);
  await expect(featured.getByRole("img")).toHaveCount(5);
  await expect(featured.getByRole("img",{ name:"ANOMALY" })).toBeVisible();
  await expect(page.locator("#artopia time")).toHaveText("8 December 2026");
  await expect(page.locator("#vs-film time")).toHaveText("28 October 2026");
  await expect(page.locator("#iadc-opening time")).toHaveText("27 October 2026");
  await expect(page.locator("#vs-film").getByRole("img")).toHaveCount(3);
  await expect(page.locator("#fury time, #red-bull time")).toHaveCount(0);
  await expect(page.locator("#courses .milestone-course-status")).toHaveText(["In progress","In progress","In progress"]);
  await expect(page.locator("#certificates")).toContainText("officially issued");
  await expect(page.locator("#certificates a")).toHaveAttribute("href","#courses");
  await page.locator(".milestone-logos img").evaluateAll(images => Promise.all(images.map(async image => {
    (image as HTMLImageElement).loading = "eager";
    await (image as HTMLImageElement).decode();
  })));
  const assets = await page.locator(".milestone-logos img").evaluateAll(images => images.map(image => image.getAttribute("src")));
  expect(assets.every(src => src?.startsWith("/images/milestones/") && !src.includes("IMG-"))).toBe(true);
  await page.screenshot({ ...capture, path:info.outputPath("milestones-desktop.png") });
  if (process.env.BUDI_MILESTONE_SCREENSHOTS) {
    await page.screenshot({ ...capture, path:process.env.BUDI_MILESTONE_SCREENSHOTS + "/milestones-desktop.png" });
  }
  await page.setViewportSize({ width:390, height:844 });
  await page.getByRole("link",{ name:"عربي" }).click();
  await expect(page.locator("main")).toHaveAttribute("dir","rtl");
  await expect(page.getByRole("heading",{ name:"إنجازات بودي" })).toBeVisible();
  await expect(page.getByText("دورة المدرسين الأولى لكرة القدم")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.locator(".milestone-logos img").evaluateAll(images => Promise.all(images.map(async image => {
    (image as HTMLImageElement).loading = "eager";
    await (image as HTMLImageElement).decode();
  })));
  if (process.env.BUDI_MILESTONE_SCREENSHOTS) {
    await page.screenshot({ ...capture, path:process.env.BUDI_MILESTONE_SCREENSHOTS + "/milestones-mobile-ar.png" });
  }
  await page.getByRole("link",{ name:"FR", exact:true }).click();
  await expect(page.getByRole("heading",{ name:"Réalisations BUDI" })).toBeVisible();
  await expect(page.locator("#artopia time")).toHaveText("8 décembre 2026");
  expect(pageErrors).toEqual([]);
});

test("Cairo hero time ticks at the minute boundary and resynchronizes on return", async ({ page }) => {
  const hydrationErrors: string[] = [];
  page.on("pageerror", error => hydrationErrors.push(error.message));
  await page.clock.install({ time:new Date("2026-01-14T09:59:53Z") });
  await page.goto("/en",{ waitUntil:"domcontentloaded" });
  const clock = page.locator("#cairo-clock time");
  await expect(clock).toHaveAttribute("datetime",/2026-01-14T/, { timeout:20_000 });
  const current = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(new Date(current + 10_000));
  await page.clock.setSystemTime(new Date("2026-01-14T09:59:58Z"));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(clock).toHaveText("11:59");
  await page.clock.runFor(2_050);
  await expect(clock).toHaveText("12:00");
  await page.clock.setSystemTime(new Date("2026-07-14T09:05:14Z"));
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(clock).toHaveText("12:05");
  expect(hydrationErrors.filter(message => /hydrat/i.test(message))).toEqual([]);
});

test("Ask BUDI distinguishes medals, event participation, ongoing courses and certificates", async ({ page }) => {
  await page.route("**/api/ask-budi/session", route => route.fulfill({status:204}));
  await page.goto("/en",{ waitUntil:"domcontentloaded" });
  await page.getByRole("button",{name:"Ask BUDI"}).click();
  const chat = page.locator("#ask-budi");
  const input = chat.getByRole("textbox");
  const answer = chat.locator(".ask-answer").last();
  async function ask(value: string) {
    await input.fill(value);
    await input.press("Enter");
  }
  await ask("بودي واخد كام ميدالية؟");
  await expect(answer).toContainText("4 ميداليات في كرة القدم");
  await expect(answer).toContainText("3 ذهبية و1 فضية");
  await ask("محمد شارك في هاكاثون إيه؟");
  await expect(answer).toContainText("الاقتصاد الأخضر");
  await expect(answer).toContainText("مفيش جايزة أو شهادة مسجلة");
  await ask("بودي بيتعلم كورسات إيه حاليًا؟");
  await expect(answer).toContainText("Cisco");
  await expect(answer).toContainText("Microsoft Office");
  await expect(answer).toContainText("Huawei");
  await expect(answer).toContainText("قيد الدراسة");
  await ask("عنده شهادات؟");
  await expect(answer).toContainText("مفيش شهادات منشورة");
  await expect(answer.getByRole("link",{name:"Milestones"})).toHaveAttribute("href","/en/milestones#certificates");
});
