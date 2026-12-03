import { expect, test } from "@playwright/test";

test("desktop portfolio, both themes and case study", async ({page}) => {
  await page.goto("/");
  await page.locator("#contact-form").waitFor({state:"attached"});
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot("homepage-dark.png", {fullPage:true,animations:"disabled"});
  for (const id of ["home","about","skills","projects","training","contact"]) {
    await expect(page.locator("#" + id)).toHaveScreenshot(id + ".png", {animations:"disabled"});
  }
  await page.locator('[data-project="noor-foods-api"]').first().click();
  await expect(page.locator("#project-dialog")).toHaveScreenshot("case-study.png", {animations:"disabled"});
  await page.keyboard.press("Escape");
  await page.locator("#theme").click();
  await page.evaluate(() => window.scrollTo(0,0));
  await expect(page).toHaveScreenshot("homepage-light.png", {animations:"disabled"});
});

test("mobile menu", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#menu").click();
  await expect(page).toHaveScreenshot("mobile-navigation.png",{animations:"disabled"});
});
