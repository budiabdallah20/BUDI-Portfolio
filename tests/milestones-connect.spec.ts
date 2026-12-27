import { expect, test, type Locator } from "@playwright/test";
import jsQR from "jsqr";
import sharp from "sharp";

test.use({ baseURL:process.env.BUDI_TEST_BASE ?? "https://127.0.0.1:3185", reducedMotion:"reduce" });

async function decodeQr(image: Locator) {
  const screenshot = await image.screenshot({ animations:"disabled" });
  const { data, info } = await sharp(screenshot).ensureAlpha().raw().toBuffer({ resolveWithObject:true });
  const read = jsQR(new Uint8ClampedArray(data), info.width, info.height);
  expect(read, "the visible QR must decode").not.toBeNull();
  return new URL(read!.data);
}

test("home shows all courses, three selected events and the Level Two win as live content", async ({ page }) => {
  await page.goto("/en#milestones",{ waitUntil:"domcontentloaded" });
  const highlights = page.locator("#milestones [data-milestone-highlight]");
  await expect(highlights).toHaveCount(7);
  await expect(highlights).toContainText([
    "Cisco", "Microsoft Office Tools", "Huawei", "AI Hackathon", "ARTOPIA", "VS-FILM", "First place",
  ]);
  await expect(page.locator("#milestones .milestone-artwork-poster img")).toHaveCount(3);
  await expect(page.locator("#milestones .milestone-artwork[data-kind=course] img")).toHaveCount(4);
  await page.locator("#milestones .milestone-artwork img").evaluateAll(images => Promise.all(images.map(async image => {
    (image as HTMLImageElement).loading = "eager";
    await (image as HTMLImageElement).decode();
  })));
  if (process.env.BUDI_QR_SCREENSHOTS) {
    await page.locator("#milestones").screenshot({ path:process.env.BUDI_QR_SCREENSHOTS + "/home-highlights.png",
      animations:"disabled", style:"nextjs-portal{visibility:hidden!important}" });
  }
  const award = highlights.filter({ hasText:"First place" });
  await expect(award).toContainText("Level Two");
  await expect(award).toContainText("Gold");
  await expect(award.getByRole("link")).toHaveAttribute("href","/en/milestones#science-football-level-two");
  await page.getByRole("link",{ name:"View all milestones" }).click();
  await expect(page.locator("#fury")).toBeVisible();
  await expect(page.locator("#red-bull")).toBeVisible();
});

test("scanning the non-interactive QR opens a responsive card with the real photo and contact links", async ({ page, request }, info) => {
  await page.goto("/en",{ waitUntil:"domcontentloaded" });
  const trigger = page.getByRole("button",{ name:"Portfolio QR" });
  await trigger.click();
  const dialog = page.getByRole("dialog",{ name:"Portfolio QR" });
  const code = dialog.getByRole("img");
  await expect(code).toBeVisible();
  await expect(dialog.getByRole("link")).toHaveCount(0);
  await code.click();
  await expect(dialog).toBeVisible();
  const target = await decodeQr(code);
  expect(target.pathname).toBe("/connect");
  expect(target.hostname).not.toMatch(/^(?:localhost|127\.)/);
  if (process.env.BUDI_QR_SCREENSHOTS) {
    await dialog.screenshot({ path:info.outputPath("qr.png"), animations:"disabled" });
    await dialog.screenshot({ path:process.env.BUDI_QR_SCREENSHOTS + "/qr.png", animations:"disabled" });
  }
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();

  await page.setViewportSize({ width:390,height:844 });
  const errors: string[] = [];
  page.on("pageerror",error=>errors.push(error.message));
  expect(target.protocol).toBe("https:");
  if (target.port === "3185") {
    expect(target.port).toBe("3185");
    expect((await request.get(new URL("/admin",target).href)).status()).toBe(404);
    expect((await request.get(new URL("/api/content",target).href)).status()).toBe(404);
  }
  const response = await page.goto(target.href,{ waitUntil:"domcontentloaded" });
  expect(response?.ok()).toBe(true);
  const card = page.locator(".connect-card");
  await expect(card.getByRole("heading",{ name:"Mohamed Abdallah" })).toBeVisible();
  await expect(card.getByRole("img",{ name:"Mohamed Abdallah" })).toHaveJSProperty("complete",true);
  expect(await card.getByRole("img",{ name:"Mohamed Abdallah" }).evaluate(img=>(img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(card.getByRole("link",{ name:"WhatsApp" })).toHaveAttribute("href",/^https:\/\/wa\.me\/\d+$/);
  await expect(card.getByRole("link",{ name:"Email" })).toHaveAttribute("href",/^mailto:/);
  await expect(card.getByRole("link",{ name:"Instagram" })).toHaveAttribute("href",/^https:\/\/www\.instagram\.com\//);
  await expect(card.getByRole("link",{ name:"CV", exact:true })).toHaveAttribute("href","/documents/cv.html");
  await card.locator(".connect-socials img").evaluateAll(images => Promise.all(images.map(async image => {
    (image as HTMLImageElement).loading = "eager";
    await (image as HTMLImageElement).decode();
  })));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(errors).toEqual([]);
  if (process.env.BUDI_QR_SCREENSHOTS) {
    await page.screenshot({path:process.env.BUDI_QR_SCREENSHOTS + "/contact-mobile.png",fullPage:true,style:"nextjs-portal{visibility:hidden!important}"});
  }
  await card.getByRole("link",{name:"CV",exact:true}).click();
  await expect(page).toHaveURL(/\/documents\/cv\.html$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
