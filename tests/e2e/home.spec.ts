import { expect, test, type Page } from "@playwright/test";

/**
 * The home page, as Axiom's: the module, Bedrock's line, one Learn button and
 * the lesson it opens in one line. Everything else is in the top bar.
 */

test.describe("home page", () => {
  test("offers exactly one Learn button that opens what comes next", async ({ page }) => {
    // What a learner with nothing done yet sees is in tests/e2e/fresh.spec.ts.
    await page.goto("/");
    const main = page.getByRole("main");
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("From first code to the frontier.");
    await expect(page.getByTestId("learn-line")).toHaveText(/\S/);

    await expect(main.getByRole("button")).toHaveCount(1);
    await expect(main.getByRole("link")).toHaveCount(0);

    await main.getByRole("button", { name: "Learn" }).click();
    await expect(page).toHaveURL(/\/lessons\/[a-z-]+(\?from=[a-z-]+)?$/);
    await expect(page.getByTestId("workbench")).toBeVisible();
  });

  test("ends with a footer line of where you stand, as Axiom does", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("contentinfo")).toHaveText(/^\d+ concepts · \d+ mastered · \d+ lessons? complete$/i);
  });

  test("burns the headline in, and shows it fully formed with reduced motion", async ({ page }) => {
    await page.goto("/");
    const char = page.locator(".burn-char").first();
    expect(await char.evaluate((element) => getComputedStyle(element).animationName)).toContain("burn-sweep");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    expect(await char.evaluate((element) => getComputedStyle(element).animationName)).toBe("none");
    expect(
      await page
        .locator(".follow-in")
        .first()
        .evaluate((element) => getComputedStyle(element).opacity),
    ).toBe("1");
  });
});

/**
 * The home page is one screen, as in Axiom: the bar, the headline, Learn and
 * the footer all fit, so it never needs a scrollbar. Each size is a common
 * screen less the browser's own bars, from a small phone with its toolbars
 * showing to a 1920 by 1080 laptop at 150 per cent.
 */
const FIT_SIZES: Record<string, { width: number; height: number }[]> = {
  mobile: [
    { width: 320, height: 480 },
    { width: 360, height: 560 },
    { width: 375, height: 548 },
    { width: 390, height: 664 },
    { width: 430, height: 740 },
  ],
  tablet: [
    { width: 768, height: 920 },
    { width: 820, height: 1080 },
    { width: 1024, height: 680 },
  ],
  desktop: [
    { width: 1280, height: 560 },
    { width: 1280, height: 639 },
    { width: 1366, height: 657 },
    { width: 1440, height: 789 },
    { width: 1536, height: 730 },
    { width: 1920, height: 969 },
  ],
};

async function settled(page: Page) {
  await expect(page.getByTestId("learn-line")).not.toHaveText(/^\s*$/);
  await page.evaluate(() => document.fonts.ready);
  // The headline and the lines under it fade in; wait until they stop moving.
  await page.waitForTimeout(1200);
}

test("the home page fits one screen without scrolling", async ({ page }, info) => {
  const sizes = FIT_SIZES[info.project.name] ?? [];
  expect(sizes.length).toBeGreaterThan(0);
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto("/");
    await settled(page);
    const fit = await page.evaluate(() => ({
      page: document.documentElement.scrollHeight,
      screen: window.innerHeight,
      footer: Math.round(document.querySelector("footer")?.getBoundingClientRect().bottom ?? 0),
      sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    expect.soft(fit.page, `page height at ${size.width}x${size.height}`).toBeLessThanOrEqual(fit.screen);
    expect.soft(fit.footer, `footer bottom at ${size.width}x${size.height}`).toBeLessThanOrEqual(fit.screen);
    expect.soft(fit.sideways, `sideways scroll at ${size.width}x${size.height}`).toBeLessThanOrEqual(0);
  }
});
