import { expect, test } from "@playwright/test";
import { answer, laneFor, openPractice, question, questions, startQuestions, type Served } from "./support/practice";

/**
 * Every lesson's questions open with exactly five spaced-repetition review
 * questions on earlier ideas, the weakest first, before its own first
 * question, as in Axiom.
 * They are made fresh for each set and marked on the server like any other
 * question. The fresh project has already had something learnt, so there is
 * something to review here; before that there is nothing, which
 * tests/e2e/fresh.spec.ts checks.
 */

test.describe.configure({ mode: "serial" });

let lesson: string;

test.beforeAll(({}, info) => {
  lesson = laneFor("review", info);
});

test("the questions open with exactly five review questions, all before the lesson's own", async ({ page }) => {
  await page.goto(`/lab/${lesson}`);
  // Before they start, the way to start them says so.
  const start = page.getByTestId("start-questions");
  if ((await start.count()) > 0)
    await expect(start).toContainText("Five spaced review questions on earlier ideas open them");

  const served = await startQuestions(page, lesson);
  const reviews = served.filter((s) => s.slot === null);
  expect(reviews).toHaveLength(5);
  // Fresh questions on earlier ideas, never on this lesson's own ideas, and never a proof or a
  // program: quick recall, or a slow question for an idea still being learnt whose reasoning lags.
  const own = new Set(served.filter((s) => s.slot !== null).map((s) => s.concept));
  for (const r of reviews) {
    expect(["code", "written"]).not.toContain(r.item.question.kind);
    expect(r.item.key).toBeDefined();
    expect(own.has(r.concept)).toBe(false);
  }

  const shown = page.locator("[data-review]");
  await expect(shown).toHaveCount(5);
  for (const n of [1, 2, 3, 4, 5]) {
    await expect(shown.nth(n - 1).getByRole("heading", { level: 3 })).toHaveText(`Review ${n} of 5`);
  }
  await expect(page.getByTestId("spaced-review")).toContainText(
    "Five questions on earlier ideas, the ones you are weakest on",
  );
  const order = await questions(page).evaluateAll((nodes) =>
    nodes.map((node) => (node.hasAttribute("data-review") ? "review" : "own")),
  );
  expect(order.slice(0, 5)).toEqual(["review", "review", "review", "review", "review"]);
  expect(order.slice(5)).not.toContain("review");
  await expect(page.getByTestId("practice-note")).toContainText("Five spaced review questions open this lesson");
});

test("a review question is marked on the server, and the same five stay on reload", async ({ page }) => {
  const served = await openPractice(page, lesson);
  const reviews = served.filter((s) => s.slot === null);
  // A typed or chosen answer, which every kind of quick question takes the same way.
  const r: Served = reviews.find((s) => s.item.key?.kind !== "expression") ?? reviews[0];
  const q = question(page, r);

  await answer(page, r, false);
  await expect(q.getByTestId("solution")).toHaveCount(0);
  await q.getByRole("button", { name: "Hint", exact: true }).click();
  await expect(q.getByRole("list", { name: "Hints" })).toBeVisible();
  await answer(page, r, true);
  await expect(q.getByTestId("solution")).toBeVisible();
  await expect(q).toHaveAttribute("data-done", "true");

  await page.reload();
  const again = page.locator("[data-review]");
  await expect(again).toHaveCount(5);
  expect(await again.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-question")))).toEqual(
    reviews.map((s) => s.instanceId),
  );
  await expect(question(page, r)).toHaveAttribute("data-done", "true");
  await expect(question(page, r).getByTestId("result")).toContainText("Correct");
  await expect(question(page, r).getByTestId("solution")).toBeVisible();
});
