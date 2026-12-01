import { expect, test } from "@playwright/test";

/**
 * The home page: the title of what comes next, one Learn button and the
 * reason in one line. Everything else is behind the menu and search.
 */

test.describe("home page", () => {
  test("offers exactly one Learn button that opens what comes next", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("The mean of a list");
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("The mean of a list");
    await expect(page.getByText("Today: one sample question in the Lab, about 10 min")).toBeVisible();

    const main = page.getByRole("main");
    await expect(main.getByRole("link")).toHaveCount(1);
    await expect(main.getByRole("button")).toHaveCount(0);

    await main.getByRole("link", { name: "Learn" }).click();
    await expect(page).toHaveURL(/\/lab$/);
    await expect(page.getByTestId("workbench")).toBeVisible();
  });

  test("keeps everything else behind the menu, at every width", async ({ page }) => {
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Open menu" });
    await expect(menu).toBeVisible();
    await menu.click();
    const drawer = page.getByRole("dialog");
    for (const label of ["Lab", "Graph", "Progress", "Career", "Costs", "Settings"]) {
      await expect(drawer.getByRole("link", { name: label })).toBeVisible();
    }
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(menu).toBeFocused();
  });

  test("menu links keep their labels even when the laptop sidebar is collapsed", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("bedrock:sidebar", "collapsed"));
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const link = page.getByRole("dialog").getByRole("link", { name: "Progress" });
    const label = link.getByText("Progress");
    await expect(label).toBeVisible();
    expect((await label.boundingBox())!.width).toBeGreaterThan(20);
  });

  test("names a few pages in the header from tablet width up, as Axiom does", async ({ page }) => {
    test.skip(test.info().project.name === "mobile", "Phones use the menu");
    await page.goto("/");
    const pages = page.getByRole("navigation", { name: "Pages" });
    for (const label of ["Graph", "Progress", "Settings"]) {
      await expect(pages.getByRole("link", { name: label })).toBeVisible();
    }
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
