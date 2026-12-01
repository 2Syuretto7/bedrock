import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const APP_PAGES = ["/lab", "/graph", "/progress", "/career", "/costs", "/settings", "/kit"];
const ALL_PAGES = ["/", ...APP_PAGES];

async function scrollToBottom(page: Page) {
  // Make the page taller than the screen whatever its content, so the
  // check holds for short pages such as home too.
  await page.evaluate(() => {
    document.body.style.paddingBottom = "200vh";
  });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForFunction(() => window.scrollY > 0);
}

test.describe("top bar", () => {
  for (const path of ["/", "/kit"]) {
    test(`stays fixed at the top while ${path} scrolls`, async ({ page }) => {
      await page.goto(path);
      const bar = page.getByTestId("top-bar");
      await expect(bar).toBeVisible();
      expect(await bar.evaluate((el) => getComputedStyle(el).position)).toBe("fixed");

      const before = await bar.boundingBox();
      await scrollToBottom(page);
      const after = await bar.boundingBox();

      expect(before?.y).toBe(0);
      expect(after?.y).toBe(0);
      expect(after?.height).toBe(56);
      await expect(bar).toBeInViewport({ ratio: 1 });
    });
  }

  test("does not cover the start of the page", async ({ page }) => {
    await page.goto("/kit");
    const bar = await page.getByTestId("top-bar").boundingBox();
    const heading = await page.getByRole("heading", { level: 1 }).boundingBox();
    expect(heading!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height);
  });
});

test.describe("every page", () => {
  for (const path of ALL_PAGES) {
    test(`${path} has no accessibility violations and no sideways scroll`, async ({ page }) => {
      // Reduced motion renders headlines fully formed, so contrast is
      // measured on the settled page, and the reduced-motion path is covered.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }
});

test.describe("sidebar on laptop and tablet", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "The sidebar is a drawer on phones");

  test("marks the current page and navigates", async ({ page }) => {
    await page.goto("/graph");
    const sidebar = page.getByRole("complementary", { name: "Primary" });
    await expect(sidebar).toBeVisible();
    await expect(sidebar.getByRole("link", { name: "Graph" })).toHaveAttribute("aria-current", "page");

    await sidebar.getByRole("link", { name: "Progress" }).click();
    await expect(page).toHaveURL(/\/progress$/);
    await expect(sidebar.getByRole("link", { name: "Progress" })).toHaveAttribute("aria-current", "page");
  });

  test("collapses to icons and remembers it after a reload", async ({ page }) => {
    await page.goto("/graph");
    const sidebar = page.getByRole("complementary", { name: "Primary" });
    const bar = page.getByTestId("top-bar");

    expect((await sidebar.boundingBox())!.width).toBe(294);
    await sidebar.getByRole("button", { name: "Collapse" }).click();
    await expect.poll(async () => (await sidebar.boundingBox())!.width).toBe(56);
    await expect.poll(async () => (await bar.boundingBox())!.x).toBe(56);

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-sidebar", "collapsed");
    expect((await sidebar.boundingBox())!.width).toBe(56);

    await sidebar.getByRole("button", { name: "Expand" }).click();
    await expect.poll(async () => (await sidebar.boundingBox())!.width).toBe(294);
  });
});

test.describe("menu on phones", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 1024, "Laptops show the sidebar");

  test("opens a drawer, closes with Escape and returns focus", async ({ page }) => {
    await page.goto("/graph");
    await expect(page.getByRole("complementary", { name: "Primary" })).toBeHidden();

    const menuButton = page.getByRole("button", { name: "Open menu" });
    await menuButton.click();
    const drawer = page.getByRole("dialog");
    await expect(drawer.getByRole("link", { name: "Costs" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(menuButton).toBeFocused();
  });

  test("navigates and closes the drawer", async ({ page }) => {
    await page.goto("/graph");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Costs" }).click();
    await expect(page).toHaveURL(/\/costs$/);
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});

test.describe("command palette", () => {
  test("opens with Ctrl+K and goes to a page", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+K");
    const palette = page.getByRole("dialog", { name: "Search Bedrock" });
    await expect(palette).toBeVisible();
    await expect(palette.getByRole("combobox")).toBeFocused();

    await page.keyboard.type("costs");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/costs$/);
    await expect(palette).toBeHidden();
  });

  test("opens from the search button and closes with Escape", async ({ page }) => {
    await page.goto("/kit");
    const search = page.getByRole("button", { name: "Search" });
    await search.click();
    const palette = page.getByRole("dialog", { name: "Search Bedrock" });
    await expect(palette).toBeVisible();

    const results = await new AxeBuilder({ page })
      .include('[role="dialog"]')
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(palette).toBeHidden();
    await expect(search).toBeFocused();
  });
});
