import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.env.BUDI_TEST_BASE || "http://127.0.0.1:3185";
const gallery = "public/images/projects/budi-portfolio";
const screenshotStyle = "nextjs-portal { visibility: hidden !important; }";
await mkdir(gallery, { recursive:true });
const browser = await chromium.launch({ channel:"chrome" });

async function capture(page, name, selector) {
  if (selector) {
    await page.locator(selector).evaluate(element => {
      element.scrollIntoView({ block:"start", behavior:"instant" });
    });
  }
  await page.evaluate(async () => {
    const visible = [...document.images].filter(image => {
      const bounds = image.getBoundingClientRect();
      return bounds.top < innerHeight && bounds.bottom > 0 && !image.src.includes("/api/memory-preview/");
    });
    for (const image of visible) image.loading = "eager";
    await Promise.race([
      Promise.allSettled(visible.map(image => image.decode())),
      new Promise(resolve => setTimeout(resolve, 1_500)),
    ]);
  });
  const screenshot = await page.screenshot({ style:screenshotStyle, timeout:10_000 });
  await sharp(screenshot).resize({ width:1240, withoutEnlargement:true }).webp({ quality:87 })
    .toFile(`${gallery}/ascension-${name}.webp`);
  process.stdout.write(`${name}\n`);
}

try {
  const projectsOnly = process.argv.includes("--projects");
  const desktop = await browser.newContext({ viewport:{ width:1440, height:900 }, reducedMotion:projectsOnly ? "no-preference" : "reduce" });
  await desktop.route("**/api/memory-preview/**", route => route.abort());
  const page = await desktop.newPage();
  if (process.argv.includes("--quality")) {
    await page.goto(base + "/en/quality", { waitUntil:"domcontentloaded" });
    await capture(page,"quality");
  } else if (projectsOnly) {
    await page.goto(base + "/en#projects", { waitUntil:"domcontentloaded" });
    await page.locator("#projects[data-scroll-drive=true]").waitFor({ timeout:25_000 });
    await capture(page,"projects","#projects");
  } else if (process.argv.includes("--achievements")) {
    await page.goto(base + "/en#milestones", { waitUntil:"domcontentloaded" });
    await page.locator(".cinema-page[data-entered=true]").waitFor({ timeout:25_000 });
    await capture(page,"achievements","#milestones");
  } else {
    await page.goto(base + "/en", { waitUntil:"domcontentloaded" });
    await page.locator(".cinema-page[data-entered=true]").waitFor({ timeout:30_000 });
    for (const [name, anchor] of [
      ["hero","home"], ["about","about"], ["frames","life-in-frames"], ["services","services"],
      ["projects","projects"], ["skills","skills"], ["achievements","milestones"],
    ]) await capture(page,name,"#" + anchor);
    await page.getByRole("button",{ name:"Ask BUDI" }).click();
    await page.getByRole("textbox").fill("What projects has Mohamed built?");
    await page.getByRole("textbox").press("Enter");
    await page.locator(".ask-answer").last().waitFor();
    await capture(page,"assistant");

    const mobile = await browser.newPage({
      viewport:{ width:390, height:844 }, deviceScaleFactor:2, isMobile:true, hasTouch:true, reducedMotion:"reduce",
    });
    await mobile.route("**/api/memory-preview/**", route => route.abort());
    await mobile.goto(base + "/en", { waitUntil:"domcontentloaded" });
    await mobile.locator(".cinema-page[data-entered=true]").waitFor({ timeout:30_000 });
    await capture(mobile,"mobile","#home");

    const opening = await browser.newPage({ viewport:{ width:1440, height:900 }, reducedMotion:"no-preference" });
    await opening.goto(base + "/en", { waitUntil:"commit" });
    await opening.locator("[data-cinematic-loader][data-active]").waitFor({ timeout:15_000 });
    await capture(opening,"loader");
  }
} finally {
  await browser.close();
}
