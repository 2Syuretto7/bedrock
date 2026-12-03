import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Appearance, as in Axiom: dark by default, light on request, or matching the device. */

const PAGES = ["/", "/lab", "/map", "/progress", "/portfolio", "/career", "/settings", "/kit"];

test.describe("appearance", () => {
  test("switches to light, remembers it, and back to dark", async ({ page }) => {
    await page.goto("/settings");
    const theme = page.getByRole("radiogroup", { name: "Theme" });
    await expect(theme.getByRole("radio", { name: "Dark" })).toHaveAttribute("aria-checked", "true");

    await theme.getByRole("radio", { name: "Light" }).click();
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(255, 255, 255)");

    // Applied before the first paint on the next page, with no flash of dark.
    await page.goto("/map");
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);

    await page.goto("/settings");
    await theme.getByRole("radio", { name: "Dark" }).click();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(13, 13, 13)");
  });

  test("matches the device when asked", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/settings");
    await page.getByRole("radio", { name: "Match device" }).click();
    await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  });

  test("keeps the code and output panes dark in the light theme", async ({ page }) => {
    test.skip(test.info().project.name === "mobile", "One pane at a time on phones");
    await page.addInitScript(() => localStorage.setItem("bedrock:theme", "light"));
    await page.goto("/lab");
    const lesson = page.getByRole("region", { name: "Lesson", exact: true });
    const output = page.getByRole("region", { name: "Output", exact: true });
    expect(await lesson.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe("rgb(255, 255, 255)");
    expect(await output.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe("rgb(13, 13, 13)");
  });

  test.describe("light theme", () => {
    for (const path of PAGES) {
      test(`${path} has no accessibility violations`, async ({ page }) => {
        test.skip(test.info().project.name !== "desktop", "Colours do not depend on the screen size");
        await page.addInitScript(() => localStorage.setItem("bedrock:theme", "light"));
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });
    }
  });
});
