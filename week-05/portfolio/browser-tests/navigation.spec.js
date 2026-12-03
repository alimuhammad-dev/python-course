import { expect, test } from "@playwright/test";

test("mobile navigation follows the toggle in keyboard order", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Toggle navigation" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Work", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("returning from desktop starts with a closed mobile menu", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Toggle navigation" });
  await toggle.click();
  await page.setViewportSize({ width: 1200, height: 800 });
  await expect(toggle).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("navigation")).toBeHidden();
});

test("current section follows anchor navigation and upward scrolling", async ({
  page,
}) => {
  await page.goto("/#journey");
  const nav = page.getByRole("navigation");
  await expect(nav.getByRole("link", { name: "Journey" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  // Scroll just inside About while Journey is still visible lower in the viewport.
  await page
    .locator("#journey")
    .evaluate((section) =>
      window.scrollBy(0, section.getBoundingClientRect().top - 120),
    );
  await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  await nav.getByRole("link", { name: "Contact" }).click();
  await expect(nav.getByRole("link", { name: "Contact" })).toHaveAttribute(
    "aria-current",
    "location",
  );
});

test("closing a filtered case study restores focus to its project", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Backend", exact: true }).click();
  const trigger = page.getByRole("button", {
    name: "View case study for Noor Foods API",
  });
  await trigger.click();
  await expect(
    page.getByRole("dialog", { name: "Noor Foods API" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(
    page.getByRole("button", { name: "Backend", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});
