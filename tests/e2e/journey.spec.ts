import { expect, test, type Page } from "@playwright/test";
import { SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { resetLearning, testDatabase } from "./support/owner";
import { answer, question, questions, servedIn, type Served } from "./support/practice";
import { cutOff, doubledRules } from "./support/rules";

/**
 * A new learner's journey, pressing Learn as they go: the first lesson, one
 * question answered wrong and put right, one whose solution is shown and a
 * fresh one in its place answered, every other question answered right but
 * one left wrong, and on. A lesson is completed only once every question in
 * it is right: until then Learn brings the learner back to it. Then Learn
 * goes on to the next lesson and never back to one already learnt. It runs
 * after every page test, on a learner who starts afresh, so what Learn
 * chooses is known.
 */

test.describe.configure({ mode: "serial" });
test.setTimeout(180_000);

const first = LESSONS[SEQUENCE[0]];
let served: Served[] = [];
/** The question answered wrong and put right at once. */
let corrected: Served;
/** The question whose solution is shown, and the fresh one served in its place. */
let shown: Served;
let fresh: Served;
/** The question left wrong when every other one is right. */
let leftWrong: Served;
let next = "";

test.beforeAll(async () => {
  await resetLearning();
});

const lessonStatus = async (id: string) => {
  const sql = testDatabase();
  try {
    const [row] = await sql<{ status: string }[]>`select status from lesson_progress where lesson_id = ${id}`;
    return row?.status ?? null;
  } finally {
    await sql.end();
  }
};

/** Puts a code question's model program in the editor beside the lesson and runs its tests. */
async function solveCode(page: Page, s: Served) {
  const q = question(page, s);
  await q.getByRole("button", { name: "Open in the editor" }).click();
  const workbench = page.getByTestId("workbench");
  await expect(workbench).toHaveAttribute("data-active-question", `q${s.instanceId}`);
  await expect(workbench).toHaveAttribute("data-runtime", "ready", { timeout: 60_000 });
  const editor = page.getByRole("textbox", { name: /Code editor/ });
  await editor.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.insertText(s.item.solution!);
  await page.getByRole("button", { name: "Run tests" }).click();
  await expect(q).toHaveAttribute("data-done", "true", { timeout: 30_000 });
}

/** A quick question whose answer this file types or chooses simply. */
const simple = (s: Served) => s.item.key !== undefined && s.item.key.kind !== "expression";

const note = (page: Page) => page.getByTestId("lesson-end");

test("a new learner: Learn opens the first lesson, with its questions and no review questions", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("button", { name: "Learn" }).click();
  await expect(page).toHaveURL(new RegExp(`/lessons/${first.id}$`));
  await expect(questions(page).first()).toBeAttached();
  served = await servedIn(first.id);
  await expect(questions(page)).toHaveCount(served.length);
  await expect(page.getByTestId("spaced-review")).toHaveCount(0);
  // A lesson is incomplete until every question in it is right.
  await expect(page.getByTestId("lesson-state")).toHaveText("Incomplete");
  await expect(page.getByTestId("practice-note")).toContainText("Get them all right to finish.");
  await expect(note(page)).toContainText(
    new RegExp(`None of ${served.length} questions done yet\\. Go to question 1$`),
  );
});

test("a wrong answer is not right, and the question stays open to put right", async ({ page }) => {
  await page.goto(`/lessons/${first.id}`);
  const quick = served.filter(simple);
  [corrected, shown] = quick;
  leftWrong = quick.at(-1)!;
  expect(new Set([corrected, shown, leftWrong]).size).toBe(3);

  await answer(page, corrected, false);
  await expect(note(page)).toContainText(new RegExp(`None of ${served.length} questions done yet\\.`));
  const q = question(page, corrected);
  await expect(q.getByRole("button", { name: "Check", exact: true })).toBeVisible();
  await expect(q).not.toHaveAttribute("data-done", "true");

  // Put right: solved, its solution shown, and one right.
  await answer(page, corrected, true);
  await expect(q).toHaveAttribute("data-done", "true");
  await expect(q.getByTestId("solution")).toBeVisible();
  await expect(note(page)).toContainText(new RegExp(`One of ${served.length} questions done\\.`));
});

test("a shown solution brings a fresh question like it, straight after, to get right", async ({ page }) => {
  await page.goto(`/lessons/${first.id}`);
  const q = question(page, shown);
  const number = /^Question (\d+) of \d+$/.exec(
    ((await q.getByRole("heading", { level: 3 }).textContent()) ?? "").trim(),
  )![1];
  await answer(page, shown, false);
  await q.getByRole("button", { name: "Show solution" }).click();
  await expect(q.getByTestId("solution")).toBeVisible();
  const pointer = q.getByTestId("fresh-one");
  await expect(pointer).toContainText("A new one like it is below. Get it right to finish.");
  await expect(pointer.getByRole("link")).toHaveText(`Go to question ${number} again`);

  const now = await servedIn(first.id);
  expect(now).toHaveLength(served.length + 1);
  fresh = now.find((s) => !served.some((t) => t.instanceId === s.instanceId))!;
  expect(fresh).toMatchObject({ templateId: shown.templateId, slot: shown.slot });
  await expect(pointer.getByRole("link")).toHaveAttribute("href", `#question-${fresh.instanceId}`);
  // Straight after the one shown, named after it, and counting in its place.
  const order = await questions(page).evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-question")));
  expect(order[order.indexOf(shown.instanceId) + 1]).toBe(fresh.instanceId);
  await expect(question(page, fresh).getByRole("heading", { level: 3 })).toHaveText(`Question ${number} again`);
  await expect(note(page)).toContainText(new RegExp(`One of ${served.length} questions done\\.`));

  await answer(page, fresh, true);
  await expect(note(page)).toContainText(new RegExp(`Two of ${served.length} questions done\\.`));
});

test("a reload mid-lesson keeps every answer, and Learn brings the learner back to the same lesson", async ({
  page,
}) => {
  await page.goto(`/lessons/${first.id}`);
  await expect(question(page, corrected).getByTestId("result")).toContainText("Correct");
  await page.reload();
  await expect(question(page, corrected).getByTestId("result")).toContainText("Correct");
  await expect(question(page, shown).getByTestId("solution")).toBeVisible();
  await expect(question(page, fresh).getByTestId("result")).toContainText("Correct");
  await expect(note(page)).toContainText(new RegExp(`Two of ${served.length} questions done\\.`));

  await page.goto("/");
  await page.getByRole("main").getByRole("button", { name: "Learn" }).click();
  await expect(page).toHaveURL(new RegExp(`/lessons/${first.id}$`));
  // The same questions, not a new set.
  expect((await servedIn(first.id)).map((s) => s.instanceId)).toEqual([...served, fresh].map((s) => s.instanceId));
});

test("every question right but one: the lesson is not complete, and Learn comes back to it", async ({ page }) => {
  await page.goto(`/lessons/${first.id}`);
  await expect(questions(page).first()).toBeAttached();
  for (const s of served) {
    if (s === corrected || s === shown || s === leftWrong) continue;
    if (s.kind === "code") await solveCode(page, s);
    else await answer(page, s, true);
  }
  await answer(page, leftWrong, false);
  await expect(note(page)).toContainText(
    new RegExp(`${served.length - 1} of ${served.length} questions done\\. Go to question \\d+$`),
  );
  await expect(note(page).getByRole("link")).toHaveAttribute("href", `#question-${leftWrong.instanceId}`);
  await expect(page.getByTestId("summary")).toHaveCount(0);
  expect(await lessonStatus(first.id)).toBe("started");
  await expect(page.getByTestId("lesson-state")).toHaveText("Incomplete");

  await page.reload();
  await expect(page.getByTestId("summary")).toHaveCount(0);
  await expect(page.getByTestId("lesson-state")).toHaveText("Incomplete");
  await page.goto("/");
  await page.getByRole("main").getByRole("button", { name: "Learn" }).click();
  await expect(page).toHaveURL(new RegExp(`/lessons/${first.id}$`));
  expect(await lessonStatus(first.id)).toBe("started");
});

test("putting the last question right completes the lesson, and it stays complete", async ({ page }) => {
  await page.goto(`/lessons/${first.id}`);
  // Nothing above the last question moves as the lesson completes: the note under the title says
  // it is done rather than vanishing, which would pull the question up under the learner's eyes.
  const last = question(page, leftWrong);
  await last.getByRole("button", { name: "Check", exact: true }).scrollIntoViewIfNeeded();
  const before = (await last.boundingBox())!.y;
  await answer(page, leftWrong, true);
  await expect(page.getByTestId("practice-note")).toHaveText(/^All (\d+|[a-z]+) questions done\. See how it went$/);
  expect((await last.boundingBox())!.y).toBe(before);
  const summary = page.getByTestId("summary");
  await expect(summary.getByRole("heading", { level: 2 })).toHaveText("Lesson complete");
  // Only first answers count here: the slip, the solution shown and the one left wrong were not right first time.
  await expect(summary).toContainText(`${served.length - 3} of ${served.length} right first time.`);
  await expect(note(page)).not.toContainText("questions done");
  expect(await lessonStatus(first.id)).toBe("completed");
  // Complete, and never mastered on the day it is learnt: each idea right first time throughout is
  // practised just now, and waits for its spaced recalls.
  await expect(page.getByTestId("lesson-state")).toHaveText("Complete");
  const slips = new Set([corrected.concept, shown.concept, leftWrong.concept]);
  for (const idea of first.teaches) {
    await expect(summary.locator("li", { hasText: idea.title })).toContainText(
      slips.has(idea.id) ? "Not yet practised" : "Practised just now",
    );
  }
  await expect(summary).not.toContainText("Mastered");
  await expect(summary).toContainText("You will practise these more in later lessons.");
  // Where this goes closes the lesson with its rule, and that one rule divides it from the summary.
  expect(await doubledRules(page)).toEqual([]);
  expect(await cutOff(page)).toEqual([]);

  await page.reload();
  await expect(page.getByTestId("summary").getByRole("heading", { level: 2 })).toHaveText("Lesson complete");
  await expect(page.getByTestId("lesson-state")).toHaveText("Complete");
  await expect(page.getByRole("button", { name: "Practise again" })).toBeVisible();
  expect(await lessonStatus(first.id)).toBe("completed");
});

test("Learn goes on to the next lesson, never back, and it opens with five review questions", async ({ page }) => {
  await page.goto(`/lessons/${first.id}`);
  // Its "Where this goes" names the lesson Learn opens next.
  await expect(page.locator(`[data-next-lesson="${SEQUENCE[1]}"]`)).toContainText(
    `Next lesson, ${LESSONS[SEQUENCE[1]].title}.`,
  );
  await page.getByTestId("summary").getByRole("button", { name: "Learn" }).click();
  // The next lesson on the path, the one the first lesson's "Where this goes" names.
  await expect(page).toHaveURL(new RegExp(`/lessons/${SEQUENCE[1]}$`));
  next = new URL(page.url()).pathname.split("/").pop()!;
  expect(next).not.toBe(first.id);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(LESSONS[next].title);
  await expect(page.locator("[data-review]")).toHaveCount(5);
  await expect(page.getByTestId("spaced-review")).toBeVisible();
  expect(await lessonStatus(first.id)).toBe("completed");
});

test("a lesson with review questions opens in one piece: its text never shows first, to be pushed down by them", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const seen = window as unknown as { early: boolean };
    seen.early = false;
    const look = () => {
      const text = document.querySelector(".lesson-body");
      if (text && getComputedStyle(text).visibility === "visible" && !document.querySelector("[data-review]"))
        seen.early = true;
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  for (const size of [
    { width: 1440, height: 900 },
    { width: 375, height: 812 },
  ]) {
    await page.setViewportSize(size);
    await page.goto(`/lessons/${next}`);
    await expect(page.locator("[data-review]")).toHaveCount(5);
    await expect(page.locator(".lesson-body")).toBeVisible();
    await expect(page.getByText("Loading your lesson…")).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { early: boolean }).early)).toBe(false);
  }
});

test("revisiting the finished lesson: Practise again is the learner's own, and Learn still goes forward", async ({
  page,
}) => {
  await page.goto(`/lessons/${first.id}`);
  await expect(page.getByTestId("summary").getByRole("heading", { level: 2 })).toHaveText("Lesson complete");
  await page.getByRole("button", { name: "Practise again" }).click();
  await expect(page.getByTestId("summary")).toHaveCount(0);
  await expect(questions(page).first()).toBeAttached();
  // Still complete, and it says so: these questions are extra.
  await expect(page.getByTestId("extra-practice")).toHaveText("Lesson finished. This is extra practice.");
  expect(await lessonStatus(first.id)).toBe("completed");

  await page.goto("/");
  await page.getByRole("main").getByRole("button", { name: "Learn" }).click();
  await expect(page).toHaveURL(new RegExp(`/lessons/${next}$`));
});

test("the first lesson's ideas show practised where every answer was right first time, and the Map has the lesson complete, none mastered yet", async ({
  page,
}) => {
  // Each idea's own page: how it stands.
  const wrong = new Set([corrected.concept, shown.concept, leftWrong.concept]);
  for (const idea of first.teaches) {
    await page.goto(`/map/${idea.id}`);
    await expect(page.locator("main article [data-part=status-label]").first()).toHaveText(
      wrong.has(idea.id) ? "Learnt" : "Practised",
    );
  }
  // The Map: lessons alone. Mastery comes over time, never on the day: nothing is mastered yet, and one lesson is complete.
  await page.goto("/map");
  const map = page.getByTestId("map");
  await expect(map.locator(`[data-lesson="${first.id}"]`)).toContainText("Complete");
  await expect(map.locator("[data-concept]")).toHaveCount(0);
  await expect(map.getByTestId("map-totals")).toContainText(/^0 of \d+ mastered/);
  await expect(map.getByTestId("module-lessons").first()).toHaveText(/^\d+ lessons? · 1 complete$/);

  // An idea's page: the lesson complete, and the five stages, Recall still to come.
  const clean = first.teaches.find((idea) => !wrong.has(idea.id))!;
  await page.goto(`/map/${clean.id}`);
  await expect(page.getByTestId("lesson-state")).toContainText("Complete");
  const ladder = page.getByTestId("ladder");
  await expect(ladder.locator("[data-stage]")).toHaveCount(5);
  await expect(ladder).toContainText("Pass the first four stages to master it. It takes at least ten days.");
  await expect(ladder.locator('[data-stage="theory"]')).toContainText("Passed");
  await expect(ladder.locator('[data-stage="practice"]')).toContainText("Passed");
  await expect(ladder.locator('[data-stage="recall"]')).toContainText("0 of 2");
  await expect(ladder.locator('[data-stage="recall"]')).toContainText("Next review:");
});
