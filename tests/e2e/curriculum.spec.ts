import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { SEQUENCE, TRACKS } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";

/**
 * The curriculum as the learner meets it: the Lab opens the next lesson,
 * the Graph maps every track, and every written lesson renders whole, in
 * order, with its maths typeset, at every size, with no accessibility
 * violations. The content itself is checked in tests/unit/content.test.ts.
 * The one answer given here is in the mean lesson, outside the sequence,
 * so the Learn button still opens the first lesson.
 */

const WRITTEN = Object.keys(LESSONS);

/** The Graph's map once progress has loaded, not the placeholder shown while it streams in. */
const settledMap = (page: Page) => page.locator('[data-testid="curriculum-map"]:not([aria-busy])');

test.describe("the curriculum", () => {
  test("the Lab opens the first lesson for a new learner", async ({ page }) => {
    await page.goto("/lab");
    await expect(page).toHaveURL(new RegExp(`/lab/${SEQUENCE[0]}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(LESSONS[SEQUENCE[0]].title);
  });

  test("an unknown lesson says it is not found", async ({ page }) => {
    await page.goto("/lab/no-such-lesson");
    await expect(page.getByText("This page could not be found.")).toBeVisible();
    await expect(page.getByTestId("workbench")).toHaveCount(0);
  });

  test("the Graph maps all ten tracks and links every written lesson", async ({ page }) => {
    await page.goto("/graph");
    const map = settledMap(page);
    expect(TRACKS).toHaveLength(10);
    for (const track of TRACKS) {
      await expect(map.getByRole("heading", { level: 2, name: `${track.number} · ${track.title}`, exact: true })).toBeVisible();
    }
    for (const id of WRITTEN) {
      await expect(map.locator(`[data-lesson="${id}"] a`)).toHaveAttribute("href", `/lab/${id}`);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("a right answer is recorded, and the Graph shows the lesson started", async ({ page }) => {
    // The mean lesson is outside the sequence, so this leaves the Learn button alone.
    await page.goto("/lab/mean-of-a-list");
    const q = page.locator("#question-mean-share");
    await q.getByLabel("Your answer").fill("6");
    await q.getByRole("button", { name: "Check", exact: true }).click();
    await expect(q.getByTestId("result")).toContainText("Correct");
    await page.goto("/graph");
    await expect(settledMap(page).locator('[data-lesson="mean-of-a-list"]')).toContainText(/In progress|Done/);
  });

  for (const id of WRITTEN) {
    test(`${id} renders whole, in order, and passes axe`, async ({ page }) => {
      const lesson = LESSONS[id];
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/lab/${id}`);
      await expect(page.getByTestId("workbench")).toHaveAttribute("data-layout", /phone|tablet|desktop/);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(lesson.title);

      const region = page.getByRole("region", { name: "Lesson", exact: true });
      const asked = await region.locator("[data-question]").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-question")));
      expect(asked).toEqual(lesson.questions.map((question) => question.id));
      await expect(region.locator("[data-try]")).toHaveCount(lesson.tries?.length ?? 0);
      await expect(page.locator(".katex-error")).toHaveCount(0);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
});
