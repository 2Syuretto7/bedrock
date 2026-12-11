import { expect, test } from "@playwright/test";
import { answer, laneFor, openPractice, question, questions, startQuestions, uncover } from "./support/practice";
import { doubledRules } from "./support/rules";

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
  await page.goto(`/lessons/${lesson}`);
  // Before they start, the way to start them says so.
  const start = page.getByTestId("start-questions");
  if ((await start.count()) > 0)
    await expect(start.locator("p").nth(1)).toHaveText(
      /^\d+ questions, plus 5 reviews at the top\. Get the \d+ right to finish\.$/,
    );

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
    "Questions on earlier lessons. Any answer moves you on.",
  );
  // The five share their rules, one between each two, as the lesson's own blocks do.
  expect(await doubledRules(page)).toEqual([]);
  const order = await questions(page).evaluateAll((nodes) =>
    nodes.map((node) => (node.hasAttribute("data-review") ? "review" : "own")),
  );
  expect(order.slice(0, 5)).toEqual(["review", "review", "review", "review", "review"]);
  expect(order.slice(5)).not.toContain("review");
  await expect(page.getByTestId("practice-note")).toContainText(
    /^5 review questions, then \d+ more\. Get the \d+ right to finish\.$/,
  );
});

test("a review question is marked on the server, and the same five stay on reload", async ({ page }) => {
  const served = await openPractice(page, lesson);
  const reviews = served.filter((s) => s.slot === null);
  // Typed or chosen answers, which every kind of quick question takes the same way.
  const simple = reviews.filter((s) => s.item.key?.kind !== "expression");
  const [missed, hit] = simple.length >= 2 ? simple : reviews;
  const q = question(page, missed);

  await uncover(page, missed);
  // Check pressed with nothing typed or chosen is not an answer: nothing is marked, and the
  // review stays open, its solution unshown.
  await q.getByRole("button", { name: "Check", exact: true }).click();
  // Each kind says what is missing: "Write an answer first.", "Fill in all 4 rows first." and so on.
  await expect(q.getByTestId("result")).toContainText(/ first\.$/);
  await expect(q).not.toHaveAttribute("data-done", "true");
  await expect(q.getByTestId("solution")).toHaveCount(0);

  // The note under the title changes with the first answer, and keeps its height, so the question
  // being answered stays where it is, at a phone's width as at a laptop's.
  await q.getByRole("button", { name: "Check", exact: true }).scrollIntoViewIfNeeded();
  const before = (await q.boundingBox())!.y;

  // A wrong answer needs nothing more: its worked solution shows at once, and the question is done.
  await answer(page, missed, false);
  expect((await q.boundingBox())!.y).toBe(before);
  await expect(q.getByTestId("solution")).toBeVisible();
  await expect(q.getByTestId("missed-recall")).toHaveText("Done. Reviews only need an answer.");
  await expect(q).toHaveAttribute("data-done", "true");
  await expect(q.getByRole("button", { name: "Check", exact: true })).toHaveCount(0);

  // A right one is solved, its solution shown too.
  const h = question(page, hit);
  await answer(page, hit, true);
  await expect(h.getByTestId("solution")).toBeVisible();
  await expect(h).toHaveAttribute("data-done", "true");
  await expect(h.getByTestId("missed-recall")).toHaveCount(0);

  await page.reload();
  const again = page.locator("[data-review]");
  await expect(again).toHaveCount(5);
  expect(await again.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-question")))).toEqual(
    reviews.map((s) => s.instanceId),
  );
  await expect(question(page, hit)).toHaveAttribute("data-done", "true");
  await expect(question(page, hit).getByTestId("result")).toContainText("Correct");
  await expect(question(page, hit).getByTestId("solution")).toBeVisible();
  await expect(question(page, missed)).toHaveAttribute("data-done", "true");
  await expect(question(page, missed).getByTestId("solution")).toBeVisible();
  // Missed, as Axiom says, never "Solution shown": the learner answered it and pressed nothing more.
  await expect(question(page, missed).getByTestId("solution")).toContainText("Missed");
  await expect(question(page, missed).getByTestId("solution")).not.toContainText("Solution shown");
  await expect(question(page, missed).getByTestId("missed-recall")).toBeVisible();
});
