import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { allModules, SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";

/**
 * The curriculum as the learner meets it: the Lab opens the next lesson,
 * the Map lists every idea module by module, as Axiom's does, and every written
 * lesson renders whole, in order, with its maths typeset, at every size,
 * with no accessibility violations. The content itself is checked in tests/unit/content.test.ts.
 * The one answer given here is in the mean lesson, outside the sequence,
 * so the Learn button still opens the first lesson and the first ideas
 * stay ready to learn.
 */

const WRITTEN = Object.keys(LESSONS);

test.describe("the curriculum", () => {
  test("the Lab opens the first lesson for a new learner", async ({ page }) => {
    await page.goto("/lab");
    await expect(page).toHaveURL(new RegExp(`/lab/${SEQUENCE[0]}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(LESSONS[SEQUENCE[0]].title);
  });

  test("an unknown lesson says it is not found", async ({ page }) => {
    await page.goto("/lab/no-such-lesson");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
    await expect(page.getByTestId("top-bar")).toHaveCount(1);
    await expect(page.getByTestId("workbench")).toHaveCount(0);
  });

  test("the Map lists every idea in teaching order, module by module, as Axiom's does", async ({ page }) => {
    await page.goto("/map");
    await expect(page.getByRole("main").getByText("Your progress", { exact: true })).toBeVisible();
    const map = page.getByTestId("map");
    await expect(map.getByTestId("map-totals")).toContainText(/\d+ of \d+ mastered/);
    await expect(map.getByTestId("map-totals")).toContainText(/\d+ modules?/);
    for (const id of WRITTEN) {
      for (const concept of LESSONS[id].teaches) {
        await expect(map.locator(`[data-concept="${concept.id}"]`)).toHaveAttribute("href", `/map/${concept.id}`);
      }
    }
    // Nothing in the sequence is answered here, so the first lesson's ideas are ready and the next one's wait.
    const first = LESSONS[SEQUENCE[0]].teaches[0].id;
    const second = LESSONS[SEQUENCE[1]].teaches[0].id;
    // A row says it in a word, as Axiom's do.
    await expect(map.locator(`[data-concept="${first}"]`)).toContainText("Ready");
    await expect(map.locator(`[data-concept="${second}"]`)).toContainText("Locked");
    // Only modules with written lessons, each with its count of ideas and what it covers; nothing still to come.
    const written = allModules().filter((entry) => entry.lessons.some((id) => Object.hasOwn(LESSONS, id)));
    await expect(map.locator("section[data-module]")).toHaveCount(written.length);
    for (const entry of written) {
      const section = map.locator(`section[data-module="${entry.id}"]`);
      await expect(section.getByRole("heading", { level: 2 })).toHaveText(`${entry.label} · ${entry.title}`);
      await expect(section).toContainText(entry.summary!);
    }
    await expect(map).not.toContainText("Still to come");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("the old Graph address opens the Map", async ({ page }) => {
    await page.goto("/graph");
    await expect(page).toHaveURL(/\/map$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Map");
  });

  test("an idea's page says what it builds on and what it opens the way to", async ({ page }) => {
    const first = LESSONS[SEQUENCE[0]];
    const idea = first.teaches.find((concept) => LESSONS[SEQUENCE[1]].requires.includes(concept.id))!;
    const opened = LESSONS[SEQUENCE[1]].teaches[0];
    await page.goto(`/map/${idea.id}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(idea.title);
    const builds = page.getByRole("region", { name: "Builds on" });
    await expect(builds).toContainText("Nothing: this is where it starts.");
    const opens = page.getByRole("region", { name: "Opens the way to" });
    await expect(opens.getByRole("link", { name: opened.title, exact: true })).toHaveAttribute("href", `/map/${opened.id}`);
    await expect(page.getByRole("link", { name: "Open the lesson" })).toHaveAttribute("href", `/lab/${first.id}`);

    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);

    // An idea that needs earlier ones says so, and offers no lesson yet.
    await page.goto(`/map/${opened.id}`);
    await expect(page.getByRole("main")).toContainText("Needs earlier ideas");
    await expect(page.getByRole("link", { name: "Open the lesson" })).toHaveCount(0);
  });

  test("an unknown idea says it is not found", async ({ page }) => {
    await page.goto("/map/no.such-idea");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
    await expect(page.getByTestId("top-bar")).toHaveCount(1);
  });

  test("a right answer is recorded, and the Map shows its ideas being learnt", async ({ page }) => {
    // The mean lesson is outside the sequence, so this leaves the Learn button alone.
    await page.goto("/lab/mean-of-a-list");
    const q = page.locator("#question-mean-share");
    await q.getByLabel("Your answer").fill("6");
    await q.getByRole("button", { name: "Check", exact: true }).click();
    await expect(q.getByTestId("result")).toContainText("Correct");
    await page.goto("/map");
    const idea = LESSONS["mean-of-a-list"].teaches[0].id;
    await expect(page.getByTestId("map").locator(`[data-concept="${idea}"]`)).toContainText(/Learning|Mastered/);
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
      // Every lesson opens with exactly three review questions on earlier ideas.
      await expect(region.locator("[data-review]")).toHaveCount(3);
      await expect(region.locator("[data-try]")).toHaveCount(lesson.tries?.length ?? 0);
      await expect(page.locator(".katex-error")).toHaveCount(0);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
});
