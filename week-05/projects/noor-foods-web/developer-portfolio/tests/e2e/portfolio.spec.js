import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("recruiter can inspect a backend case study and return to the index", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  const sections = ["home", "about", "skills", "projects", "journey", "contact"];
  for (const id of sections) await expect(page.locator("#" + id)).toBeAttached();
  await page.locator("#navigation").getByRole("link", {name: /projects/i}).click();
  await expect(page).toHaveURL(/#projects$/);
  await page.locator('[data-filter="Backend"]').click();
  const entry = page.locator('#project-index [data-project="noor-foods-api"]').first();
  await entry.click();
  await expect(page.locator("#project-dialog")).toBeVisible();
  await expect(page.locator("#project-dialog")).toContainText(/Noor Foods/i);
  await page.keyboard.press("Escape");
  await expect(page.locator("#project-dialog")).toBeHidden();
  await expect(entry).toBeFocused();
  await page.locator('[data-filter="All"]').click();
  expect(errors).toEqual([]);
});

test("mobile navigation can be closed with Escape and used to visit contact", async ({page}) => {
  await page.setViewportSize({width: 375, height: 667});
  await page.goto("/");
  const menu = page.locator("#menu");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeFocused();
  await menu.click();
  await page.locator("#navigation").getByRole("link", {name:/contact/i}).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
});

test("theme follows system default and remembers explicit preference", async ({page}) => {
  await page.emulateMedia({colorScheme:"dark"});
  await page.goto("/");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme","dark");
  await page.locator("#theme").click();
  await expect(root).toHaveAttribute("data-theme","light");
  await page.reload();
  await expect(root).toHaveAttribute("data-theme","light");
  await page.locator("#theme").click();
  await expect(root).toHaveAttribute("data-theme","dark");
});

test("training entries expand and resume is a real PDF", async ({page,request}) => {
  await page.goto("/");
  const entry = page.locator("#training details").last();
  if (await entry.getAttribute("open") !== null) await entry.locator("summary").click();
  await entry.locator("summary").click();
  await expect(entry).toHaveAttribute("open","");
  await entry.locator("summary").click();
  await expect(entry).not.toHaveAttribute("open","");
  const resume = page.locator("a[download]").first();
  const url = await resume.evaluate(el => el.href);
  const response = await request.get(url);
  expect(response.ok()).toBe(true);
  expect((await response.body()).subarray(0,5).toString()).toBe("%PDF-");
});

test("empty and invalid contact requests remain on the page", async ({page}) => {
  await page.goto("/#contact");
  const form = page.locator("#contact-form");
  await form.locator('[type="submit"]').click();
  await expect(form.locator(':invalid, [aria-invalid="true"]').first()).toBeAttached();
  await form.locator('[name="email"]').fill("invalid");
  await form.locator('[type="submit"]').click();
  await expect(form.locator('[name="email"]')).toBeVisible();
  expect(await form.locator('[name="email"]').evaluate(el => !el.validity.valid || el.getAttribute("aria-invalid") === "true")).toBe(true);
  await expect(page).toHaveURL(/#contact$/);
});

test("document has no horizontal overflow at requested breakpoints", async ({page}) => {
  await page.goto("/");
  for (const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1440,900],[1920,1080],[2560,1440]]) {
    await page.setViewportSize({width,height});
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, String(width) + "px viewport").toBeLessThanOrEqual(1);
  }
});

for (const theme of ["light","dark"]) {
  test("axe checks initial page in " + theme, async ({page,browserName}) => {
    test.skip(browserName !== "chromium","Shared DOM audit runs in Chromium");
    await page.emulateMedia({colorScheme:theme});
    await page.goto("/");
    await page.locator("#contact-form").waitFor({state:"attached"});
    const results = await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]).analyze();
    expect(results.violations.map(v => ({id:v.id,nodes:v.nodes.map(n => n.target)}))).toEqual([]);
  });
}
test("case-study views change, unavailable categories explain empty results", async ({page}) => {
  await page.goto("/");
  await page.locator('[data-project="noor-foods-api"]').first().click();
  const dialog = page.locator("#project-dialog");
  await dialog.locator('[data-view="1"]').click();
  await expect(dialog.locator('[data-panel="1"]')).toBeVisible();
  await expect(dialog.locator('[data-panel="0"]')).toBeHidden();
  await dialog.locator("[data-close]").click();
  await page.locator('[data-filter="AI and Automation"]').click();
  await expect(page.locator("#catalogue-results")).toContainText(/no published projects/i);
});

test("keyboard skip, footer and clipboard fallback remain usable", async ({page}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link",{name:/skip to content/i})).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
  await page.locator("#copy-email").click();
  await expect(page.locator("#copy-status")).toContainText(/copied|select and copy/i);
  await expect(page.locator("#year")).toHaveText(String(new Date().getFullYear()));
  await page.getByRole("link",{name:/back to top/i}).click();
  await expect(page).toHaveURL(/#home$/);
});

test("all local images resolve and section targets exist", async ({page,request}) => {
  await page.goto("/");
  await page.locator("#contact-form").waitFor({state:"attached"});
  const images = await page.locator("img").evaluateAll(nodes=>nodes.map(node=>node.src));
  for (const image of new Set(images)) {
    const response = await request.get(image);
    expect(response.ok(),image).toBe(true);
    expect(response.headers()["content-type"],image).toMatch(/^image\//);
  }
  const absent = await page.locator('a[href^="#"]').evaluateAll(links =>
    links.map(link=>link.hash.slice(1)).filter(id=>!document.getElementById(id)));
  expect(absent).toEqual([]);
});
