import { expect, test } from "@playwright/test";

/**
 * The home page, as Axiom's: the module, Bedrock's line, one Learn button and
 * the lesson it opens in one line. Everything else is in the top bar.
 */

test.describe("home page", () => {
  test("offers exactly one Learn button that opens what comes next", async ({ page }) => {
    await page.goto("/");
    const main = page.getByRole("main");
    await expect(main.getByText("Foundations 1", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("From first code to the frontier.");
    await expect(page.getByTestId("learn-line")).toHaveText("The mean of a list: where it all starts, about 15 min");

    await expect(main.getByRole("link")).toHaveCount(1);
    await expect(main.getByRole("button")).toHaveCount(0);

    await main.getByRole("link", { name: "Learn" }).click();
    await expect(page).toHaveURL(/\/lab$/);
    await expect(page.getByTestId("workbench")).toBeVisible();
  });

  test("ends with a footer line of where you stand, as Axiom does", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("contentinfo")).toHaveText(/^1 concept · 0 mastered$/i);
  });

  test("burns the headline in, and shows it fully formed with reduced motion", async ({ page }) => {
    await page.goto("/");
    const char = page.locator(".burn-char").first();
    expect(await char.evaluate((element) => getComputedStyle(element).animationName)).toContain("burn-sweep");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    expect(await char.evaluate((element) => getComputedStyle(element).animationName)).toBe("none");
    expect(await page.locator(".follow-in").first().evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
  });
});
