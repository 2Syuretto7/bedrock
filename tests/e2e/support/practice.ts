import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";
import { testDatabase } from "./owner";

/**
 * Practice as the end-to-end tests drive it. Questions are served afresh
 * from each lesson's bank, so a test cannot know them in advance: it reads
 * what was served, answer key and all, from the local test database, and
 * answers as the learner would.
 *
 * Tests run side by side at three screen sizes against one learner, and a
 * lesson has one set open at a time, so each kind of test practises in
 * lessons of its own, a different one at each size (`laneFor`). The fresh
 * project (tests/e2e/fresh.spec.ts) runs before them all, on the first
 * lesson, which no lane uses. No lane uses the second either, whose ideas
 * tests/e2e/curriculum.spec.ts needs still locked.
 */

export type ServedItem = {
  /** The question's words, in Markdown. */
  prompt: string;
  question:
    | { kind: "number" | "expression" }
    | { kind: "output"; code: string }
    | { kind: "word"; code?: string }
    | { kind: "choice"; options: string[]; code?: string }
    | { kind: "code"; fileName: string; starterCode: string; tests: string }
    | { kind: "written"; genre: "proof"; criteria: string[] };
  key?:
    | { kind: "number"; value: number; tolerance?: number }
    | { kind: "expression"; expected: string }
    | { kind: "output"; expected: string }
    | { kind: "word"; expected: string; accept?: string[] }
    | { kind: "choice"; correct: number; options: number };
  /** A quick question served as a choice of four: its answer as written, typed (engine/learn/choices.ts). */
  typed?: { key: { kind: string; value?: number } };
  /** A code question's reference code, or a proof's reference proof. */
  solution?: string;
  explanation?: string;
  hints: string[];
};

export type Served = {
  instanceId: string;
  templateId: string;
  concept: string;
  kind: string;
  mode: "fluency" | "reasoning";
  /** Null for a spaced review question. */
  slot: string | null;
  item: ServedItem;
};

/** Each kind of test's lesson at each screen size. */
const LANES: Record<string, Record<string, string>> = {
  lesson: { mobile: "num-laws", tablet: "num-fractions", desktop: "num-decimals" },
  review: { mobile: "num-integers", tablet: "num-division", desktop: "num-primes" },
  tutor: { mobile: "num-estimation", tablet: "py-arithmetic", desktop: "py-variables" },
  workbench: { mobile: "py-text", tablet: "py-errors", desktop: "py-programs" },
  proof: { mobile: "num-ratios", tablet: "num-percentages", desktop: "num-fraction-arithmetic" },
};

export function laneFor(kind: keyof typeof LANES, info: TestInfo): string {
  return LANES[kind][info.project.name] ?? LANES[kind].desktop;
}

/** The newest set on a lesson, question by question, as the database holds it. */
export async function servedIn(lessonId: string): Promise<Served[]> {
  const sql = testDatabase();
  try {
    const rows = await sql<
      {
        id: string;
        template_id: string;
        concept: string;
        kind: string;
        mode: "fluency" | "reasoning";
        slot: string | null;
        item: ServedItem;
      }[]
    >`
      select i.id::text as id, i.template_id, i.concept, i.kind, i.mode, i.slot, i.item
      from item_instances i
      where i.set_id = (select id from practice_sets where lesson_id = ${lessonId} order by created_at desc limit 1)
      order by i.position`;
    return rows.map((r) => ({
      instanceId: r.id,
      templateId: r.template_id,
      concept: r.concept,
      kind: r.kind,
      mode: r.mode,
      slot: r.slot,
      item: r.item,
    }));
  } finally {
    await sql.end();
  }
}

/** The newest set on a lesson, by its id. */
export async function newestSet(lessonId: string): Promise<string> {
  const sql = testDatabase();
  try {
    const [row] = await sql<{ id: string }[]>`
      select id::text as id from practice_sets where lesson_id = ${lessonId} order by created_at desc limit 1`;
    if (!row) throw new Error(`${lessonId} has no set`);
    return row.id;
  } finally {
    await sql.end();
  }
}

/** Forgets a lesson's sets, so the next visit offers to start its questions afresh. */
export async function clearPractice(lessonId: string) {
  const sql = testDatabase();
  try {
    await sql`delete from practice_sets where lesson_id = ${lessonId}`;
  } finally {
    await sql.end();
  }
}

/** The lesson's questions on its page, once they are there. */
export const questions = (page: Page) => page.locator("[data-question]");
export const question = (page: Page, s: Served) => page.locator(`#question-${s.instanceId}`);

/** A proof: every set with slow questions carries one, when its ideas have any. */
export const isProof = (s: Served) => s.item.question.kind === "written";

/**
 * Opens a lesson and starts its questions with Start the questions, as the
 * learner does, then returns what was served. With `wanted`, starts afresh
 * until the set has what the test needs: sets are drawn at random, and the
 * least served questions come first, so a few tries see every kind.
 */
export async function startQuestions(
  page: Page,
  lessonId: string,
  wanted?: (own: Served[]) => boolean,
): Promise<Served[]> {
  for (let attempt = 0; attempt < 15; attempt++) {
    await clearPractice(lessonId);
    await page.goto(`/lessons/${lessonId}`);
    const start = page.getByTestId("start-questions");
    await expect(start).toBeVisible();
    await start.getByTestId("practise-lesson").click();
    await expect(questions(page).first()).toBeAttached();
    const served = await servedIn(lessonId);
    if (!wanted || wanted(served.filter((s) => s.slot !== null))) {
      await expect(questions(page)).toHaveCount(served.length);
      return served;
    }
  }
  throw new Error(`No set on ${lessonId} had what the test needs`);
}

/** Opens a lesson whose questions a test already started. */
export async function openPractice(page: Page, lessonId: string): Promise<Served[]> {
  await page.goto(`/lessons/${lessonId}`);
  await expect(questions(page).first()).toBeAttached();
  return servedIn(lessonId);
}

const keyOf = (s: Served) => {
  if (!s.item.key) throw new Error(`${s.templateId} has no key`);
  return s.item.key;
};

/** A number the key accepts, written as a learner would type it. */
export function rightNumber(s: Served): string {
  const key = keyOf(s);
  if (key.kind !== "number") throw new Error(`${s.templateId} is not a number question`);
  return String(key.value);
}

/** The number a question's answer is: a slow one typed, or a quick one served as a choice made from a typed number. */
export function numberAnswer(s: Served): number | null {
  const key = s.item.key;
  if (key?.kind === "number") return key.value;
  const typed = s.item.typed?.key;
  return typed?.kind === "number" && typed.value !== undefined ? typed.value : null;
}

/** The maths as a learner types it: 7/20 for a fraction, which the field turns into one. */
export function typedMaths(latex: string): string {
  return latex.replace(/\\frac\{(\d+)\}\{(\d+)\}/g, "$1/$2");
}

/** A maths answer this file can type key by key: a whole number, a fraction, or a sum of plain terms such as 3x-12. */
export function typeable(s: Served): boolean {
  const key = s.item.key;
  if (key?.kind !== "expression") return false;
  return /^(\d+|\\frac\{\d+\}\{\d+\}|[0-9a-z][0-9a-z+-]*)$/.test(key.expected);
}

/** Timed, as System 1 is: a choice or a short answer, covered until Start. A proof or a program, System 2, is not. */
export const isTimedServed = (s: Served) => s.item.question.kind !== "code" && s.item.question.kind !== "written";

/** Presses Start on a timed question still covered, as the learner must before it shows; nothing on any other. */
export async function uncover(page: Page, s: Served) {
  const q = question(page, s);
  await expect(q).toBeAttached();
  if ((await q.getAttribute("data-covered")) === "true") {
    await q.getByRole("button", { name: "Start", exact: true }).click();
  }
  await expect(q).not.toHaveAttribute("data-covered", "true");
}

/**
 * Gives a quick question an answer, right or wrong, and presses Check,
 * pressing Start first on a timed one. A maths answer is typed into the
 * field; the others are filled or chosen.
 */
export async function answer(page: Page, s: Served, right: boolean) {
  await uncover(page, s);
  const q = question(page, s);
  const key = keyOf(s);
  switch (key.kind) {
    case "number":
      await q.getByLabel("Your answer").fill(right ? String(key.value) : String(key.value + 1 + (key.tolerance ?? 0)));
      break;
    case "output":
      await q.getByLabel("What it prints").fill(right ? key.expected : `${key.expected}0`);
      break;
    case "word":
      await q.getByLabel("Your answer").fill(right ? key.expected : `${key.expected}x`);
      break;
    case "choice":
      await q
        .getByRole("radio")
        .nth(right ? key.correct : (key.correct + 1) % key.options)
        .check();
      break;
    case "expression": {
      await expect(q.getByTestId("maths-field")).toHaveAttribute("data-status", "ready");
      const field = q.locator("math-field");
      await field.click();
      await expect(field).toBeFocused();
      await page.keyboard.press("ControlOrMeta+a");
      await page.keyboard.press("Backspace");
      await page.keyboard.type(right ? typedMaths(key.expected) : "123456");
      break;
    }
  }
  await q.getByRole("button", { name: "Check", exact: true }).click();
  await expect(q.getByTestId("result")).toContainText(right ? "Correct" : "Not yet");
}

/** The ordinal a question carries on the page, such as 3 in "Question 3 of 9". */
export async function numberOf(q: Locator): Promise<number> {
  const label = (await q.getByRole("heading", { level: 3 }).textContent()) ?? "";
  const match = /^(?:Question|Review) (\d+) of \d+$/.exec(label.trim());
  if (!match) throw new Error(`Unexpected label: ${label}`);
  return Number(match[1]);
}
