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

const PAGE_LINKS = ["Lab", "Graph", "Progress", "Career", "Costs", "Settings"];

test.describe("consistent pages", () => {
  for (const path of ALL_PAGES) {
    test(`${path} starts under the wordmark`, async ({ page }) => {
      await page.goto(path);
      const mark = await page.getByTestId("top-bar").getByRole("link", { name: "Bedrock", exact: true }).boundingBox();
      const heading = await page.getByRole("heading", { level: 1 }).boundingBox();
      expect(Math.abs(heading!.x - mark!.x)).toBeLessThanOrEqual(1);
    });
  }

  test("the lab lines up with the wordmark on a wide screen too", async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) < 1440, "Laptops and wider");
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.goto("/lab");
    const mark = await page.getByTestId("top-bar").getByRole("link", { name: "Bedrock", exact: true }).boundingBox();
    const heading = await page.getByRole("heading", { level: 1 }).boundingBox();
    expect(Math.abs(heading!.x - mark!.x)).toBeLessThanOrEqual(1);
  });

  test("every page header names its page as the menu does", async ({ page }) => {
    const eyebrows: Record<string, string> = {
      "/graph": "Concepts",
      "/progress": "Mastery",
      "/career": "Jobs",
      "/costs": "Spend",
      "/settings": "Account",
    };
    for (const [path, word] of Object.entries(eyebrows)) {
      await page.goto(path);
      await expect(page.getByRole("main").getByText(word, { exact: true }).first()).toBeVisible();
    }
  });
});

test.describe("navigation lives in the top bar only", () => {
  for (const path of ALL_PAGES) {
    test(`${path} has no sidebar and no side drawer`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("complementary")).toHaveCount(0);
      await expect(page.getByRole("button", { name: /open menu/i })).toHaveCount(0);
    });
  }
});

test.describe("top bar links on tablets and laptops", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 768, "Phones use Menu");

  test("lists every page and Search, marks the current page and navigates", async ({ page }) => {
    await page.goto("/graph");
    const bar = page.getByTestId("top-bar");
    for (const label of PAGE_LINKS) {
      await expect(bar.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(bar.getByRole("button", { name: "Search" })).toBeVisible();
    await expect(bar.getByRole("link", { name: "Graph", exact: true })).toHaveAttribute("aria-current", "page");

    await bar.getByRole("link", { name: "Progress", exact: true }).click();
    await expect(page).toHaveURL(/\/progress$/);
    await expect(bar.getByRole("link", { name: "Progress", exact: true })).toHaveAttribute("aria-current", "page");

    await bar.getByRole("link", { name: "Bedrock", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("spaces every link evenly, in one style", async ({ page }) => {
    await page.goto("/kit");
    const nav = page.getByTestId("top-bar").getByRole("navigation", { name: "Main" });
    const items = nav.locator(":scope > a, :scope > button");
    const boxes = await items.evaluateAll((elements) =>
      elements.map((element) => {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return { left: box.left, right: box.right, size: style.fontSize, colour: style.color };
      }),
    );
    expect(boxes.length).toBe(PAGE_LINKS.length + 1);
    const gaps = boxes.slice(1).map((box, index) => Math.round(box.left - boxes[index].right));
    expect(new Set(gaps).size).toBe(1);
    expect(new Set(boxes.map((box) => box.size)).size).toBe(1);
    expect(new Set(boxes.map((box) => box.colour)).size).toBe(1);
  });
});

test.describe("menu on phones", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 768, "Wider screens show every link");

  test("drops the pages down from the top bar, closes with Escape and returns focus", async ({ page }) => {
    await page.goto("/graph");
    const menuButton = page.getByTestId("top-bar").getByRole("button", { name: "Menu" });
    await menuButton.click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu.getByRole("link", { name: /Costs/ })).toBeVisible();

    // From the top, full width: not a drawer from the side.
    const box = (await menu.boundingBox())!;
    expect(box.x).toBe(0);
    expect(box.y).toBe(0);
    expect(Math.round(box.width)).toBe(page.viewportSize()!.width);

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(menuButton).toBeFocused();
  });

  test("navigates and closes the menu", async ({ page }) => {
    await page.goto("/graph");
    await page.getByTestId("top-bar").getByRole("button", { name: "Menu" }).click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: /Costs/ }).click();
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
