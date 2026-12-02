import { expect, test } from "@playwright/test";

/** The Portfolio, as Axiom's: every capstone passed, typeset and ready to print, and until then a plain note. */

test("says what will be kept there, and leads back to Learn", async ({ page }) => {
  await page.goto("/portfolio");
  const main = page.getByRole("main");
  await expect(main.getByText("Your work", { exact: true })).toBeVisible();
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Portfolio");
  await expect(main).toContainText("Every capstone you have passed, in your own words and code, typeset and ready to print.");
  const empty = page.getByTestId("portfolio-empty");
  await expect(empty).toContainText("Nothing here yet.");
  await expect(empty.getByRole("link", { name: "Back to Learn" })).toHaveAttribute("href", "/");
});

test("is on the top bar, between Progress and Career", async ({ page, viewport }) => {
  test.skip((viewport?.width ?? 0) < 768, "Phones use Menu");
  await page.goto("/portfolio");
  const links = page.getByTestId("top-bar").getByRole("navigation", { name: "Main" }).getByRole("link");
  await expect(links).toHaveText(["Lab", "Map", "Progress", "Portfolio", "Career", "Settings"]);
  await expect(links.filter({ hasText: "Portfolio" })).toHaveAttribute("aria-current", "page");
});
