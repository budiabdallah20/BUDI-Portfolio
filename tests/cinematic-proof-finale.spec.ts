import { expect, test } from "@playwright/test";

test.use({
  baseURL: process.env.BUDI_TEST_BASE ?? "https://localhost:8443", ignoreHTTPSErrors: true, reducedMotion: "reduce",
  launchOptions: { executablePath: process.env.BUDI_TEST_CHROMIUM },
});

const home = "/en?sections=all";

test("canonical work, career evidence and no unsupported credentials", async ({ page }) => {
  await page.goto(home);
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered", "true", { timeout: 20000 });
  const work = page.locator("#projects");
  const cards = work.locator(".proof-project");
  const visible = work.locator(".proof-project:visible");
  const all = await cards.count();
  expect(all).toBeGreaterThan(0);
  const live = await cards.locator(".proof-project-meta [data-display-state=live]").count();
  const pad = (n: number) => String(n).padStart(2, "0");
  await expect(work.locator(".workx-counters strong")).toHaveText([pad(all), pad(live)]);
  await expect(work.locator(".work-filters")).toHaveCount(0);
  expect(await visible.count()).toBe(all);
  const archive = page.locator("#certificates");
  await expect(page.locator("#home .cinema-stats")).toHaveCount(0);
  await expect(archive).toHaveCount(0);
  await expect(page.locator("a[href*='#certificates']")).toHaveCount(0);
});

test("service to case study to skill to scoped contact", async ({ page }) => {
  await page.goto(home);
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered","true",{timeout:20000});
  await page.locator("#explore-system").click();
  const details = page.getByRole("dialog");
  await details.getByRole("link",{name:"View project"}).click();
  await expect(details).toBeHidden();
  await expect(page).toHaveURL(/#work-/);
  const id = new URL(page.url()).hash.slice(1);
  const card = page.locator(`[id="${id}"]`);
  await card.getByRole("link",{name:/Read case study/}).click();
  await expect(page).toHaveURL(/\/projects\/raqib$/, { timeout: 30000 });
  const skill = page.locator(".case-related-skills a").first();
  await skill.click();
  await expect(page).toHaveURL(/#work-skill-/, { timeout: 30000 });
  const target = new URL(page.url()).hash.slice(1);
  await expect(page.locator(`[id="${target}"]`)).toBeVisible();
  await page.goto("/en/projects/raqib");
  await page.getByRole("link",{name:"Discuss your project"}).click();
  await expect(page).toHaveURL(/#contact-service-system$/, { timeout: 30000 });
  const contact = page.locator("#contact");
  await expect(contact.getByText("Selected service")).toBeVisible();
  await expect(contact.getByRole("link",{name:"Send an email"})).toHaveAttribute("href", /\?subject=/);
  await contact.getByRole("link",{name:"Clear"}).click();
  await expect(contact.getByText("Selected service")).toHaveCount(0);
});

test("support method actions and footer anchors work in mobile RTL", async ({ page }) => {
  await page.setViewportSize({width:320,height:640});
  await page.goto("/fr/support");
  await page.evaluate(() => { document.documentElement.dir = "rtl"; });
  const support = page.locator(".support-page");
  const providers = support.locator(".finale-donation-card");
  await expect(providers).toHaveCount(3);
  for (const method of ["Vodafone Cash", "TapTap Send", "InstaPay"]) {
    const provider = providers.filter({ has: page.getByRole("heading", { name: method, exact: true }) });
    await expect(provider.getByRole("heading", { name: method })).toBeVisible();
    if (await provider.getAttribute("data-ready") === "true") {
      await expect(provider.getByRole("link", { name: "Ouvrir le prestataire" })).toHaveAttribute("href", /^https:\/\//);
    } else {
      await expect(provider.getByRole("button", { name: "Ouvrir le prestataire" })).toBeDisabled();
    }
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.goto("/fr#support");
  await expect(page.locator(".cinema-page")).toHaveAttribute("data-entered","true",{timeout:20000});
  const footer=page.locator("#footer");
  for (const id of ["projects"]) {
    await expect(footer.locator('nav a[href="#' + id + '"]')).toBeVisible();
  }
  await expect(footer.locator('nav a[href="#my-setup"]')).toHaveCount(0);
  await expect(footer.getByRole("button", { name: "Une prière pour mon père" })).toBeVisible();
  await expect(footer.locator("a[href='/images/museum/credits.html']")).toBeVisible();
  await expect(footer.locator("a[href='/security']")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await footer.getByRole("link",{name:"Retour en haut"}).click();
  await expect(page).toHaveURL(/#home$/);
});
