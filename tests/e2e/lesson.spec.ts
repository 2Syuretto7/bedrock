import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * A lesson is one page, as in Axiom: each idea, then a question
 * on it, then the next idea. Quick questions are marked on the server,
 * give hints on request and never the answer, and explain themselves only
 * once solved. Code questions are covered by tests/e2e/workbench.spec.ts.
 */

const ORDER = [
  "mean-share",
  "mean-formula",
  "mean-missing",
  "mean-print",
  "mean-outlier",
  "mean-empty",
  "lab-mean",
  "lab-running-mean",
];

async function openLesson(page: Page) {
  await page.goto("/lab/mean-of-a-list");
  await expect(page.getByTestId("workbench")).toHaveAttribute("data-layout", /phone|tablet|desktop/);
  return page.getByRole("region", { name: "Lesson", exact: true });
}

const question = (page: Page, id: string) => page.locator(`#question-${id}`);
const result = (q: Locator) => q.getByTestId("result");

async function check(q: Locator) {
  await q.getByRole("button", { name: "Check", exact: true }).click();
}

test.describe("lesson flow", () => {
  test("theory and questions run in one flow, each question just after its part", async ({ page }) => {
    const lesson = await openLesson(page);

    const questions = lesson.locator("[data-question]");
    await expect(questions).toHaveCount(ORDER.length);
    expect(await questions.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-question")))).toEqual(ORDER);
    for (const [index, id] of ORDER.entries()) {
      await expect(question(page, id).getByRole("heading", { level: 3 })).toHaveText(`Question ${index + 1} of 8`);
    }

    // Each question follows the section it asks about, before the next heading.
    const placement = await lesson.evaluate((root) => {
      const out: Record<string, string> = {};
      let heading = "Introduction";
      for (const node of Array.from(root.querySelectorAll("h2, [data-question]"))) {
        if (node.tagName === "H2") heading = node.textContent ?? "";
        else out[node.getAttribute("data-question") ?? ""] = heading;
      }
      return out;
    });
    expect(placement).toEqual({
      "mean-share": "Fair shares",
      "mean-formula": "The definition",
      "mean-missing": "Worked examples",
      "mean-print": "The mean in Python",
      "mean-outlier": "Where it breaks",
      "mean-empty": "Where it breaks",
      "lab-mean": "Write it",
      "lab-running-mean": "Write it",
    });

    // No tabs, steps or pages to move between: only the output's own views.
    await expect(page.getByRole("tablist")).toHaveCount(1);
    await expect(page.getByRole("tablist", { name: "Output views" })).toHaveCount(1);
    await expect(page.getByTestId("practice-note")).toHaveText(
      "Eight questions sit in this lesson, each just after the part it asks about.",
    );
    await expect(page.getByTestId("lesson-end")).toContainText("None of the eight questions is done yet. Go to question 1");
  });

  test("a number question says not yet, gives hints, then explains once right", async ({ page }) => {
    await openLesson(page);
    const q = question(page, "mean-share");
    const answer = q.getByLabel("Your answer");

    await answer.fill("5");
    await check(q);
    await expect(result(q)).toContainText("Not yet");
    await expect(answer).toHaveAttribute("aria-invalid", "true");
    await expect(q.getByTestId("explanation")).toHaveCount(0);

    // Hints come one at a time, and none gives the answer away.
    await q.getByRole("button", { name: "Hint", exact: true }).click();
    const hints = q.getByRole("list", { name: "Hints" });
    await expect(hints.getByRole("listitem")).toHaveCount(1);
    await q.getByRole("button", { name: "Another hint (2 of 2)" }).click();
    await expect(hints.getByRole("listitem")).toHaveCount(2);
    await expect(q.getByRole("button", { name: /hint/i })).toHaveCount(0);
    await expect(hints).not.toContainText("6");

    // Editing the answer clears the old mark.
    await answer.fill("6");
    await expect(result(q)).not.toContainText("Not yet");
    await check(q);
    await expect(result(q)).toContainText("Correct");
    await expect(q.getByTestId("explanation")).toBeVisible();
    await expect(q.getByRole("button", { name: "Check", exact: true })).toHaveCount(0);
    await expect(q).toHaveAttribute("data-done", "true");
    await expect(page.getByTestId("practice-note")).toHaveText("One of eight questions done. Go to question 2");

    // Solved stays solved after a reload.
    await page.reload();
    await expect(result(q)).toContainText("Correct");
    await expect(q.getByTestId("explanation")).toBeVisible();
    await expect(q.getByLabel("Your answer")).toHaveValue("6");
  });

  test("a choice question marks the option chosen", async ({ page }) => {
    await openLesson(page);
    const q = question(page, "mean-print");

    await q.getByRole("radio", { name: "15" }).check();
    await check(q);
    await expect(result(q)).toContainText("Not yet");

    await q.getByRole("radio", { name: "5.0" }).check();
    await check(q);
    await expect(result(q)).toContainText("Correct");
    await expect(q.getByTestId("explanation")).toBeVisible();
    await expect(q.getByRole("radio", { name: "5.0" })).toBeDisabled();
  });

  test("a formula question accepts any equivalent form", async ({ page }) => {
    await openLesson(page);
    const q = question(page, "mean-formula");
    await expect(q.getByTestId("maths-field")).toHaveAttribute("data-status", "ready");
    const field = q.locator("math-field");

    await field.click();
    await expect(field).toBeFocused();
    await page.keyboard.type("a+b+c");
    await check(q);
    await expect(result(q)).toContainText("Not yet");

    await field.click();
    await expect(field).toBeFocused();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.press("Backspace");
    // A third of the sum, written differently from the key.
    await page.keyboard.type("1/3");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.type("(a+b+c)");
    await check(q);
    await expect(result(q)).toContainText("Correct");
  });

  test("Go to question jumps to the next one left to do", async ({ page }) => {
    await openLesson(page);
    const first = question(page, "mean-share");
    await first.getByLabel("Your answer").fill("6");
    await check(first);
    await expect(result(first)).toContainText("Correct");

    await page.getByTestId("practice-note").getByRole("link", { name: "Go to question 2" }).click();
    await expect(page).toHaveURL(/#question-mean-formula$/);
    await expect(question(page, "mean-formula").getByRole("heading", { level: 3 })).toBeInViewport();
  });

  test("the answers and explanations never reach the browser before solving", async ({ page }) => {
    const sources: Promise<string>[] = [];
    page.on("response", (response) => {
      const type = response.headers()["content-type"] ?? "";
      if (/javascript|html|x-component/.test(type)) sources.push(response.text().catch(() => ""));
    });
    await openLesson(page);
    await page.waitForLoadState("networkidle");
    const everything = (await Promise.all(sources)).join("\n");
    expect(everything.length).toBeGreaterThan(1000);
    // Words that only the answer key holds.
    expect(everything).not.toContain("Three of the four numbers are below 4");
    expect(everything).not.toContain("frac{a+b+c}{3}");
  });

  test("passes axe with marks and hints showing", async ({ page }) => {
    await openLesson(page);
    const q = question(page, "mean-share");
    await q.getByLabel("Your answer").fill("5");
    await check(q);
    await expect(result(q)).toContainText("Not yet");
    await q.getByRole("button", { name: "Hint", exact: true }).click();
    const solved = question(page, "mean-missing");
    await solved.getByLabel("Your answer").fill("6");
    await check(solved);
    await expect(solved.getByTestId("explanation")).toBeVisible();

    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
