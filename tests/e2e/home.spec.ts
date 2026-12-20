import { expect, test, type Page } from "@playwright/test";
import { doubledRules } from "./support/rules";
import { visibleTextOutsideButtons } from "./support/visible-text";

/**
 * The home page, as Arnav set: the top bar and one Learn button, centred
 * across the page and between the bar and the foot of the screen. No
 * module, headline, sentence, line under the button or footer.
 */

/** Waits for the learner's state to stream in and the fonts to settle. */
async function settled(page: Page) {
  await expect(page.locator("main [data-testid=learn]")).toHaveCount(1);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}

/** How far the Learn button's centre is from the centre of the space under the bar, across and down. */
async function offCentre(page: Page) {
  return page.evaluate(() => {
    const button = document.querySelector("main [data-testid=learn]")!.getBoundingClientRect();
    const bar = document.querySelector("[data-testid=top-bar]")!.getBoundingClientRect();
    return {
      across: Math.abs(button.left + button.width / 2 - window.innerWidth / 2),
      down: Math.abs(button.top + button.height / 2 - (bar.bottom + window.innerHeight) / 2),
    };
  });
}

test.describe("home page", () => {
  test("offers exactly one Learn button that opens what comes next", async ({ page }) => {
    // What a learner with nothing done yet sees is in tests/e2e/fresh.spec.ts.
    await page.goto("/");
    await settled(page);
    const main = page.getByRole("main");
    await expect(main.getByRole("button")).toHaveCount(1);
    await expect(main.getByRole("button")).toHaveAccessibleName("Learn");
    await expect(main.getByRole("link")).toHaveCount(0);

    await main.getByRole("button", { name: "Learn" }).click();
    await expect(page).toHaveURL(/\/lessons\/[a-z-]+$/);
    await expect(page.getByTestId("workbench")).toBeVisible();
  });

  test("shows Learn and nothing else: no module, headline, sentence, line or footer", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    // The only words on the page under the bar are the button's.
    expect(await visibleTextOutsideButtons(page)).toBe("");
    await expect(page.getByRole("contentinfo")).toHaveCount(0);
    await expect(page.getByTestId("learn-line")).toHaveCount(0);
    await expect(page.getByText("From first code to the frontier.")).toHaveCount(0);
    await expect(page.getByText(/\d+ lessons? · \d+ complete · \d+ mastered/i)).toHaveCount(0);
    // A heading names the page for screen readers, and takes no room on the screen.
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Bedrock");
    expect(
      await page.getByRole("heading", { level: 1 }).evaluate((element) => element.getBoundingClientRect().width),
    ).toBeLessThanOrEqual(1);
    expect(await doubledRules(page)).toEqual([]);
  });

  test("centres Learn across the page and under the bar, never at the left", async ({ page }) => {
    await page.goto("/");
    await settled(page);
    const { across, down } = await offCentre(page);
    expect(across).toBeLessThanOrEqual(1);
    expect(down).toBeLessThanOrEqual(1);
    // Well clear of the left edge the wordmark keeps.
    const wordmark = (await page.locator("[data-part=bar] a[href='/']").boundingBox())!;
    const button = (await page.locator("main [data-testid=learn]").boundingBox())!;
    expect(button.x).toBeGreaterThan(wordmark.x + 40);
  });
});

/**
 * The home page is one screen, with Learn in the middle of it: it never
 * needs a scrollbar. Each size is a common screen less the browser's own
 * bars, from a small phone with its toolbars showing to a 1920 by 1080
 * laptop at 150 per cent.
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

test("the home page fits one screen, with Learn centred, without scrolling", async ({ page }, info) => {
  const sizes = FIT_SIZES[info.project.name] ?? [];
  expect(sizes.length).toBeGreaterThan(0);
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto("/");
    await settled(page);
    const fit = await page.evaluate(() => ({
      page: document.documentElement.scrollHeight,
      screen: window.innerHeight,
      sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    expect.soft(fit.page, `page height at ${size.width}x${size.height}`).toBeLessThanOrEqual(fit.screen);
    expect.soft(fit.sideways, `sideways scroll at ${size.width}x${size.height}`).toBeLessThanOrEqual(0);
    const { across, down } = await offCentre(page);
    expect.soft(across, `Learn across the middle at ${size.width}x${size.height}`).toBeLessThanOrEqual(1);
    expect.soft(down, `Learn down the middle at ${size.width}x${size.height}`).toBeLessThanOrEqual(1);
  }
});
