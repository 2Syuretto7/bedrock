import { expect, test, type Page } from "@playwright/test";
import { SEQUENCE } from "@/content/curriculum";
import { LESSONS } from "@/content/lessons";
import { resetLearning, testDatabase } from "./support/owner";
import { answer, question, questions, servedIn, type Served } from "./support/practice";

/**
 * A new learner's journey, pressing Learn as they go: the first lesson, one
 * question answered wrong and put right, every other question answered, one
 * left wrong at the end, and on. A lesson is completed once, when every
 * question in it has been answered; Learn then goes on to the next lesson
 * and never back to one already learnt. It runs after every page test, on a
 * learner who starts afresh, so what Learn chooses is known.
 */

test.describe.configure({ mode: "serial" });
test.setTimeout(180_000);

const first = LESSONS[SEQUENCE[0]];
let served: Served[] = [];
/** The question answered wrong and put right at once. */
let corrected: Served;
/** The question answered wrong last of all, which completes the lesson. */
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
  await expect(page.getByTestId("learn-line")).toHaveText(new RegExp(`^${first.title}: where it all starts`));
  await page.getByRole("main").getByRole("button", { name: "Learn" }).click();
  await expect(page).toHaveURL(new RegExp(`/lab/${first.id}$`));
  await expect(questions(page).first()).toBeAttached();
  served = await servedIn(first.id);
  await expect(questions(page)).toHaveCount(served.length);
  await expect(page.getByTestId("spaced-review")).toHaveCount(0);
  await expect(note(page)).toContainText(new RegExp(`No of ${served.length} questions answered\\. Go to question 1$`));
});

test("a wrong answer counts as answering, and the question stays open to put right", async ({ page }) => {
  await page.goto(`/lab/${first.id}`);
  const quick = served.filter(simple);
  corrected = quick[0];
  leftWrong = quick.at(-1)!;
  expect(leftWrong).not.toBe(corrected);

  await answer(page, corrected, false);
  await expect(note(page)).toContainText(new RegExp(`One of ${served.length} questions answered\\.`));
  const q = question(page, corrected);
  await expect(q.getByRole("button", { name: "Check", exact: true })).toBeVisible();
  await expect(q).not.toHaveAttribute("data-done", "true");

  // Put right: solved, its solution shown, and still one answered.
  await answer(page, corrected, true);
  await expect(q).toHaveAttribute("data-done", "true");
  await expect(q.getByTestId("solution")).toBeVisible();
  await expect(note(page)).toContainText(new RegExp(`One of ${served.length} questions answered\\.`));
});

test("a reload mid-lesson keeps every answer, and Learn brings the learner back to the same lesson", async ({ page }) => {
  await page.goto(`/lab/${first.id}`);
  await expect(question(page, corrected).getByTestId("result")).toContainText("Correct");
  await page.reload();
  await expect(question(page, corrected).getByTestId("result")).toContainText("Correct");
  await expect(note(page)).toContainText(new RegExp(`One of ${served.length} questions answered\\.`));

  await page.goto("/");
  await expect(page.getByTestId("learn-line")).toHaveText(`${first.title}: finish the lesson`);
  await page.getByRole("main").getByRole("button", { name: "Learn" }).click();
  await expect(page).toHaveURL(new RegExp(`/lab/${first.id}$`));
  // The same questions, not a new set.
  expect((await servedIn(first.id)).map((s) => s.instanceId)).toEqual(served.map((s) => s.instanceId));
});

test("answering every question completes the lesson, even with the last one wrong", async ({ page }) => {
  await page.goto(`/lab/${first.id}`);
  await expect(questions(page).first()).toBeAttached();
  for (const s of served) {
    if (s === corrected || s === leftWrong) continue;
    if (s.kind === "code") await solveCode(page, s);
    else await answer(page, s, true);
    expect(await lessonStatus(first.id)).toBe("started");
  }
  await expect(note(page)).toContainText(new RegExp(`${served.length - 1} of ${served.length} questions answered\\.`));
  await expect(page.getByTestId("summary")).toHaveCount(0);

  await answer(page, leftWrong, false);
  const summary = page.getByTestId("summary");
  await expect(summary.getByRole("heading", { level: 2 })).toHaveText("Lesson complete");
  await expect(summary).toContainText(`${served.length - 2} of ${served.length} right first time.`);
  await expect(page.getByTestId("still-open")).toContainText("One question is still open to get right if you wish");
  await expect(page.getByTestId("still-open").getByRole("link")).toHaveAttribute("href", `#question-${leftWrong.instanceId}`);
  expect(await lessonStatus(first.id)).toBe("completed");
  // The question left wrong can still be put right.
  await expect(question(page, leftWrong).getByRole("button", { name: "Check", exact: true })).toBeVisible();
});

test("the lesson stays complete on a reload, and the question left open can be put right", async ({ page }) => {
  await page.goto(`/lab/${first.id}`);
  await expect(page.getByTestId("summary").getByRole("heading", { level: 2 })).toHaveText("Lesson complete");
  await answer(page, leftWrong, true);
  await expect(page.getByTestId("still-open")).toHaveCount(0);
  await expect(page.getByTestId("summary").getByRole("heading", { level: 2 })).toHaveText("Lesson complete");
  await page.reload();
  await expect(page.getByTestId("summary").getByRole("heading", { level: 2 })).toHaveText("Lesson complete");
  await expect(page.getByRole("button", { name: "Practise again" })).toBeVisible();
  expect(await lessonStatus(first.id)).toBe("completed");

  // Home names the next lesson and the one it builds on, in one short line, as Axiom's does.
  // The line streams in after the page, so wait for it rather than read the placeholder.
  await page.goto("/");
  const learnLine = page.getByTestId("learn-line");
  await expect(learnLine).toHaveText(new RegExp(`^[^:]+(: [^:]+)?: builds on ${first.title}$`));
  expect(((await learnLine.textContent()) ?? "").length).toBeLessThan(80);
});

test("Learn goes on to the next lesson, never back, and it opens with three review questions", async ({ page }) => {
  await page.goto(`/lab/${first.id}`);
  await page.getByTestId("summary").getByRole("button", { name: "Learn" }).click();
  await expect(page).toHaveURL(new RegExp(`/lab/(?!${first.id})[a-z-]+\\?from=${first.id}$`));
  next = new URL(page.url()).pathname.split("/").pop()!;
  expect(next).not.toBe(first.id);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(LESSONS[next].title);
  await expect(page.locator("[data-review]")).toHaveCount(3);
  await expect(page.getByTestId("spaced-review")).toBeVisible();
  expect(await lessonStatus(first.id)).toBe("completed");
});

test("revisiting the finished lesson: Practise again is the learner's own, and Learn still goes forward", async ({ page }) => {
  await page.goto(`/lab/${first.id}`);
  await expect(page.getByTestId("summary").getByRole("heading", { level: 2 })).toHaveText("Lesson complete");
  await page.getByRole("button", { name: "Practise again" }).click();
  await expect(page.getByTestId("summary")).toHaveCount(0);
  await expect(questions(page).first()).toBeAttached();
  // Still complete, and it says so: these questions are extra.
  await expect(page.getByTestId("extra-practice")).toHaveText(
    "You have completed this lesson. These questions are extra practice on it, which changes nothing about the lesson.",
  );
  expect(await lessonStatus(first.id)).toBe("completed");

  await page.goto("/");
  await expect(page.getByTestId("learn-line")).toHaveText(`${LESSONS[next].title}: finish the lesson`);
  await page.getByRole("main").getByRole("button", { name: "Learn" }).click();
  await expect(page).toHaveURL(new RegExp(`/lab/${next}$`));
});

test("the Map shows the first lesson's ideas mastered where every answer was right first time", async ({ page }) => {
  await page.goto("/map");
  const map = page.getByTestId("map");
  const wrong = new Set([corrected.concept, leftWrong.concept]);
  for (const idea of first.teaches) {
    await expect(map.locator(`[data-concept="${idea.id}"]`)).toContainText(wrong.has(idea.id) ? "Learning" : "Mastered");
  }
});
