import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { doubledRules } from "./support/rules";

const APP_PAGES = ["/lessons", "/map", "/portfolio", "/settings", "/design"];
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
  for (const path of ["/", "/design"]) {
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
    await page.goto("/design");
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

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });

    test(`${path} draws no rule twice`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await doubledRules(page)).toEqual([]);
    });
  }
});

/** The bar's pages in the order Arnav set, with the Learn page under the wordmark. */
const PAGE_LINKS = ["Portfolio", "Map", "Settings"];

test.describe("consistent pages", () => {
  // Home is Learn alone, centred, as Arnav set (tests/e2e/home.spec.ts); every other page starts at the left.
  for (const path of APP_PAGES) {
    test(`${path} starts under the wordmark`, async ({ page }) => {
      await page.goto(path);
      const mark = await page.getByTestId("top-bar").getByRole("link", { name: "Bedrock", exact: true }).boundingBox();
      const heading = await page.getByRole("heading", { level: 1 }).boundingBox();
      expect(Math.abs(heading!.x - mark!.x)).toBeLessThanOrEqual(1);
    });
  }

  test("the lesson lines up with the wordmark on a wide screen too", async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) < 1440, "Laptops and wider");
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.goto("/lessons");
    const mark = await page.getByTestId("top-bar").getByRole("link", { name: "Bedrock", exact: true }).boundingBox();
    const heading = await page.getByRole("heading", { level: 1 }).boundingBox();
    expect(Math.abs(heading!.x - mark!.x)).toBeLessThanOrEqual(1);
  });

  test("every page header carries its eyebrow: Axiom's where Axiom has the page, else the menu's word", async ({
    page,
  }) => {
    const eyebrows: Record<string, string> = {
      "/map": "Your progress",
      "/portfolio": "Your work",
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

  test("lists every page, marks the current one and navigates", async ({ page }) => {
    await page.goto("/map");
    const bar = page.getByTestId("top-bar");
    for (const label of PAGE_LINKS) {
      await expect(bar.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(bar.getByRole("link")).toHaveCount(PAGE_LINKS.length + 1);
    // Portfolio first, then the Map, then Settings: never the Map first.
    await expect(bar.getByRole("navigation", { name: "Main" }).getByRole("link")).toHaveText(PAGE_LINKS);
    await expect(bar.getByRole("button")).toHaveCount(0);
    await expect(bar.getByRole("link", { name: "Map", exact: true })).toHaveAttribute("aria-current", "page");

    await bar.getByRole("link", { name: "Portfolio", exact: true }).click();
    await expect(page).toHaveURL(/\/portfolio$/);
    await expect(bar.getByRole("link", { name: "Portfolio", exact: true })).toHaveAttribute("aria-current", "page");

    await bar.getByRole("link", { name: "Bedrock", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("spaces every link evenly, in one style", async ({ page }) => {
    await page.goto("/design");
    const nav = page.getByTestId("top-bar").getByRole("navigation", { name: "Main" });
    const items = nav.locator(":scope > a");
    const boxes = await items.evaluateAll((elements) =>
      elements.map((element) => {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return { left: box.left, right: box.right, size: style.fontSize, colour: style.color };
      }),
    );
    expect(boxes.length).toBe(PAGE_LINKS.length);
    const gaps = boxes.slice(1).map((box, index) => Math.round(box.left - boxes[index].right));
    expect(new Set(gaps).size).toBe(1);
    expect(new Set(boxes.map((box) => box.size)).size).toBe(1);
    expect(new Set(boxes.map((box) => box.colour)).size).toBe(1);
  });
});

test.describe("menu on phones", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= 768, "Wider screens show every link");

  test("drops the pages down from the top bar, closes with Escape and returns focus", async ({ page }) => {
    await page.goto("/map");
    const menuButton = page.getByTestId("top-bar").getByRole("button", { name: "Menu" });
    await menuButton.click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    for (const label of ["Learn", ...PAGE_LINKS])
      await expect(menu.getByRole("link", { name: new RegExp(label) })).toBeVisible();
    // In the bar's order, after Learn.
    await expect(menu.getByRole("link")).toHaveText(["Learn", ...PAGE_LINKS].map((label) => new RegExp(`^${label}`)));

    // From the top, full width: not a drawer from the side. It drops 8 px into place, as Axiom's does.
    await expect.poll(async () => (await menu.boundingBox())?.y).toBe(0);
    const box = (await menu.boundingBox())!;
    expect(box.x).toBe(0);
    expect(Math.round(box.width)).toBe(page.viewportSize()!.width);

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(menuButton).toBeFocused();
  });

  test("navigates and closes the menu", async ({ page }) => {
    await page.goto("/map");
    await page.getByTestId("top-bar").getByRole("button", { name: "Menu" }).click();
    await page
      .getByRole("dialog", { name: "Menu" })
      .getByRole("link", { name: /Portfolio/ })
      .click();
    await expect(page).toHaveURL(/\/portfolio$/);
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});

test.describe("pages Axiom does not have", () => {
  for (const path of ["/progress", "/career"]) {
    test(`${path} is gone, and says so as Axiom's not-found page does`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
      await expect(page.getByTestId("top-bar").getByRole("link", { name: "Bedrock", exact: true })).toBeVisible();
      await expect(page.getByRole("link", { name: "Go home" })).toHaveAttribute("href", "/");
    });
  }
});

test.describe("no search", () => {
  test("Ctrl+K does nothing and nothing offers search", async ({ page }) => {
    await page.goto("/design");
    await page.keyboard.press("Control+K");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /search/i })).toHaveCount(0);
    await expect(page.getByRole("searchbox")).toHaveCount(0);
  });

  test("the old costs address opens AI spending in Settings, with no cap on the tutor", async ({ page }) => {
    await page.goto("/costs");
    await expect(page).toHaveURL(/\/settings#ai-spending$/);
    const spending = page.getByRole("region", { name: "AI spending" });
    await expect(spending).toContainText("There is no cap.");
    await expect(spending).not.toContainText("soft cap");
  });
});
