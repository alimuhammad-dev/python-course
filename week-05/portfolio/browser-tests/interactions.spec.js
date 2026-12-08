import { expect, test } from "@playwright/test";

test("project search combines with filters and recovers from empty results", async ({ page }) => {
  await page.goto("/#work");
  const search = page.getByRole("searchbox", { name: "Search projects" });
  const projects = page.getByRole("region", { name: "Selected work." });
  const results = projects.getByRole("status", { name: "Project results" });

  await projects.getByRole("button", { name: "Backend", exact: true }).click();
  await search.fill("postgresql fastapi");
  await expect(results).toHaveText("1 project");
  await expect(projects.getByRole("heading", { name: "Noor Foods API" })).toBeVisible();

  await search.fill("React");
  await expect(projects.getByRole("heading", { name: "No matching projects" })).toBeVisible();
  await projects.getByRole("button", { name: "Show all projects" }).click();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
  await expect(results).toHaveText("8 projects");

  await projects.getByRole("button", { name: "Full-Stack", exact: true }).click();
  await expect(results).toHaveText("2 projects");
  await projects.getByRole("button", { name: "Start preparing" }).click();
  await expect(projects.getByText("Preparing", { exact: true })).toBeVisible();
  await projects.getByRole("button", { name: "Receive one" }).click();
  await expect(projects.getByText("13 bags in stock")).toBeVisible();
});

test("engineering focus opens working demos and the theme survives reload", async ({ page }) => {
  await page.goto("/");
  const stack = page.getByRole("complementary", { name: "Engineering lab" });
  await stack.getByRole("button", { name: "Mobile", exact: true }).click();
  await expect(stack.locator("[data-viewport]")).toHaveAttribute("data-viewport", "mobile");

  const focus = stack.getByRole("group", { name: "Explore engineering focus" });
  const backend = focus.getByRole("button", { name: "Backend focus", exact: true });
  await backend.focus();
  await page.keyboard.press("Enter");
  await expect(backend).toHaveAttribute("aria-pressed", "true");
  await expect(focus.getByRole("button", { name: "Frontend focus" })).toHaveAttribute("aria-pressed", "false");
  await expect(stack.getByText("Database-backed APIs with FastAPI and PostgreSQL.")).toBeVisible();
  await stack.getByRole("combobox", { name: "Demo endpoint" }).selectOption("/training");
  await stack.getByRole("button", { name: "Run", exact: true }).click();
  await expect(stack.getByText("200 OK")).toBeVisible();
  await expect(stack.locator("code")).toContainText('"completed"');

  const theme = page.getByRole("button", { name: "Light theme" });
  await expect(theme).toHaveAttribute("aria-pressed", "true");
  await theme.click();
  await page.reload();
  await expect(theme).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await theme.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("the storefront preview updates its cart and keeps state when it stays visible", async ({ page }) => {
  await page.goto("/#work");
  const cart = page.getByRole("group", { name: "Interactive preview for Product List & Cart" });
  await cart.getByRole("button", { name: "Add Notebook to demo cart" }).click();
  await expect(cart.getByText("1 item")).toBeVisible();
  await page.getByRole("group", { name: "Filter projects" }).getByRole("button", { name: "Frontend" }).click();
  await expect(cart.getByText("$12.00", { exact: false }).last()).toContainText("$12.00");
  await expect(cart.getByText("1 item")).toBeVisible();
  await cart.getByRole("button", { name: "Reset demo cart" }).click();
  await expect(cart.getByText("0 items")).toBeVisible();
});

test("quick search finds case studies by technology and restores focus on close", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Quick search" });
  await trigger.focus();
  await page.keyboard.press("Control+k");
  const menu = page.getByRole("dialog", { name: "Quick search" });
  const input = menu.getByRole("combobox");
  await expect(input).toBeFocused();
  await input.fill("no-such-stack");
  await expect(menu.getByText(/No results/)).toBeVisible();
  await input.fill("SQLModel");
  await expect(menu.getByRole("option", { name: /Noor Foods API/ })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Noor Foods API" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();

  await trigger.click();
  await menu.getByRole("combobox").fill("Contact");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.getByRole("heading", { name: "Let’s talk." })).toBeFocused();
});
