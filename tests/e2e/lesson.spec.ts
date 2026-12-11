import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { LESSONS } from "@/content/lessons";
import { RETIRED_LESSONS } from "@/content/retired";
import { testDatabase } from "./support/owner";
import {
  answer,
  isTimedServed,
  laneFor,
  newestSet,
  openPractice,
  placeOf,
  question,
  questions,
  rightNumber,
  startQuestions,
  typeable,
  typedMaths,
  uncover,
  type Served,
} from "./support/practice";

/**
 * A lesson is one page, as in Axiom: each idea, then a question on it, then
 * the next idea. Its questions are a set served from the lesson's bank, each
 * just after the part it asks about. Quick questions are marked on the
 * server, give hints on request and never the answer, and show their
 * solution only once solved. A quick question is timed: covered until
 * Start, then shown with its clock running from the press, timed on the
 * server. Code questions are covered by
 * tests/e2e/workbench.spec.ts, and the review at the top by
 * tests/e2e/review.spec.ts.
 */

test.describe.configure({ mode: "serial" });

let lesson: string;
/** The set this file works on: started once, then answered test by test. */
let served: Served[];

const KINDS = ["number", "choice", "expression"] as const;
const fits = (s: Served, kind: (typeof KINDS)[number]) =>
  kind === "expression" ? typeable(s) : s.item.key?.kind === kind;
const own = () => served.filter((s) => s.slot !== null);
const ofKind = (kind: (typeof KINDS)[number]) => own().find((s) => fits(s, kind))!;
const COUNT = "(\\d+|[a-z]+)";
/** A time as a question words it: "45 s", "1 min" or "1 min 30 s". */
const TIME = "(\\d+ s|\\d+ min( \\d+ s)?)";

/** The lesson's slots in the order its body places them. */
const slotOrder = (id: string) =>
  [...readFileSync(`content/lessons/${id}/body.tsx`, "utf8").matchAll(/<Slot id="([^"]+)"/g)].map((m) => m[1]);

/** The longest stretch of plain words in a text: what would show if the text reached the page. */
const plainRuns = (text: string) => (text.match(/[A-Za-z][A-Za-z ,.]{29,}/g) ?? []).sort((a, b) => b.length - a.length);
const plainRun = (text: string) => plainRuns(text)[0];

test.beforeAll(({}, info) => {
  lesson = laneFor("lesson", info);
});

test("Start the questions puts a set among the lesson's parts, each just after its part", async ({ page }) => {
  served = await startQuestions(page, lesson, (mine) => KINDS.every((kind) => mine.some((s) => fits(s, kind))));
  await expect(page.getByTestId("workbench")).toHaveAttribute("data-layout", /phone|tablet|desktop/);
  const region = page.getByRole("region", { name: "Lesson", exact: true });

  // The lesson's own questions, after the five reviews, in the order of the parts they follow.
  const slots = slotOrder(lesson);
  const expected = [...own()].sort((a, b) => slots.indexOf(a.slot!) - slots.indexOf(b.slot!));
  expect(expected.every((s) => slots.includes(s.slot!))).toBe(true);
  const shown = region.locator("[data-question]:not([data-review])");
  await expect(shown).toHaveCount(expected.length);
  expect(await shown.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-question")))).toEqual(
    expected.map((s) => s.instanceId),
  );
  const labels = await shown.evaluateAll((nodes) => nodes.map((node) => node.querySelector("h3")?.textContent));
  expect(labels).toEqual(expected.map((_, n) => `Question ${n + 1} of ${expected.length}`));

  // No tabs, steps or pages to move between: only the output's own views.
  await expect(page.getByRole("tablist")).toHaveCount(1);
  await expect(page.getByRole("tablist", { name: "Output views" })).toHaveCount(1);
  await expect(page.getByTestId("lesson-end")).toContainText(
    new RegExp(`None of ${COUNT} questions done yet\\. Go to review 1$`),
  );
});

test("a practice set's address opens its lesson's page, as Axiom's does, and an unknown one is not found", async ({
  page,
}) => {
  await page.goto(`/practice/${await newestSet(lesson)}`);
  await expect(page).toHaveURL(new RegExp(`/lessons/${lesson}$`));
  await expect(questions(page)).toHaveCount(served.length);
  for (const unknown of ["999999999", "not-a-set"]) {
    await page.goto(`/practice/${unknown}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
    await expect(page.getByTestId("top-bar")).toHaveCount(1);
  }
});

test("a retired lesson's address opens the lesson that teaches its ideas now", async ({ page }) => {
  const retired = Object.entries(RETIRED_LESSONS).filter(([id]) => !Object.hasOwn(LESSONS, id));
  expect(retired.length).toBeGreaterThan(0);
  for (const [id, { into }] of retired) {
    await page.goto(`/lessons/${id}`);
    await expect(page).toHaveURL(new RegExp(`/lessons/${into}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(LESSONS[into].title);
  }
});

test("a page left open across an update of Bedrock reloads itself and keeps the answer", async ({ page }) => {
  await openPractice(page, lesson);
  const s = ofKind("number");
  const typed = String(Number(rightNumber(s)) + 7);
  await uncover(page, s);
  await question(page, s).getByLabel("Your answer").fill(typed);

  // As after an update: the server no longer has the action this page was built with.
  let replaced = false;
  await page.route(`**/lessons/${lesson}`, async (route) => {
    const request = route.request();
    if (replaced || request.method() !== "POST" || !request.headers()["next-action"]) return route.fallback();
    replaced = true;
    await route.continue({ headers: { ...request.headers(), "next-action": "00".repeat(21) } });
  });
  const reloaded = page.waitForEvent("load");
  await question(page, s).getByRole("button", { name: "Check", exact: true }).click();
  await reloaded;
  expect(replaced).toBe(true);

  // The newer page, with the answer as it was typed, not yet marked.
  const q = question(page, s);
  await expect(q.getByLabel("Your answer")).toHaveValue(typed);
  await expect(q.getByText("Page reloaded for an update. Your answer is kept.")).toBeVisible();
  await expect(q.getByTestId("result")).not.toContainText(/Correct|Not yet/);
  await page.unroute(`**/lessons/${lesson}`);

  // Kept once: a later visit starts empty, and a timed question stays started.
  await page.reload();
  await expect(question(page, s)).not.toHaveAttribute("data-covered", "true");
  await expect(question(page, s).getByLabel("Your answer")).toHaveValue("");
});

test("a number question says not yet, gives hints, then shows its solution once right", async ({ page }) => {
  await openPractice(page, lesson);
  const s = ofKind("number");
  const q = question(page, s);
  const box = q.getByLabel("Your answer");

  await answer(page, s, false);
  await expect(box).toHaveAttribute("aria-invalid", "true");
  await expect(q.getByTestId("solution")).toHaveCount(0);

  // Hints come one at a time, as many as the question has.
  const total = s.item.hints.length;
  await q.getByRole("button", { name: "Hint", exact: true }).click();
  const hints = q.getByRole("list", { name: "Hints" });
  await expect(hints.getByRole("listitem")).toHaveCount(1);
  for (let n = 2; n <= total; n++) {
    await q.getByRole("button", { name: `Another hint (${n} of ${total})` }).click();
    await expect(hints.getByRole("listitem")).toHaveCount(n);
  }
  await expect(q.getByRole("button", { name: /hint/i })).toHaveCount(0);

  // Editing the answer clears the old mark.
  await box.fill(rightNumber(s));
  await expect(q.getByTestId("result")).not.toContainText("Not yet");
  await q.getByRole("button", { name: "Check", exact: true }).click();
  await expect(q.getByTestId("result")).toContainText("Correct");
  await expect(q.getByTestId("solution")).toBeVisible();
  await expect(q.getByRole("button", { name: "Check", exact: true })).toHaveCount(0);
  await expect(q).toHaveAttribute("data-done", "true");
  await expect(page.getByTestId("practice-note")).toContainText(
    new RegExp(`^One of ${COUNT} questions done\\. Go to `),
  );

  // Solved stays solved after a reload.
  await page.reload();
  await expect(question(page, s).getByTestId("result")).toContainText("Correct");
  await expect(question(page, s).getByTestId("solution")).toBeVisible();
  await expect(question(page, s).getByLabel("Your answer")).toHaveValue(rightNumber(s));
});

test("a timed question stays covered until Start, and its clock runs on the server from the press, through a reload", async ({
  page,
}) => {
  await openPractice(page, lesson);
  const used = new Set(KINDS.map((kind) => ofKind(kind).instanceId));
  const answerable = (s: Served) =>
    isTimedServed(s) && !used.has(s.instanceId) && (s.item.key?.kind === "number" || s.item.key?.kind === "choice");
  const [first, second] = own().filter(answerable);
  test.skip(!second, "This set has too few timed questions left to answer");

  // Covered: the label, the time and Start, and no prompt anywhere on the page.
  const q = question(page, first);
  await expect(q).toHaveAttribute("data-covered", "true");
  await expect(q.getByText(new RegExp(`^Quick · ${TIME}$`))).toBeVisible();
  await expect(q.getByRole("button", { name: "Start", exact: true })).toBeVisible();
  await expect(q.getByRole("button", { name: "Check", exact: true })).toHaveCount(0);
  await expect(q.getByRole("button", { name: "Hint", exact: true })).toHaveCount(0);
  await expect(q.getByRole("button", { name: "Ask the tutor about this question" })).toHaveCount(0);

  // Start shows it, puts the cursor in the answer, and starts the clock, and nothing moves: the label and
  // the clock stay put, and the prompt takes the place of the line that asked to press Start.
  const start = q.getByRole("button", { name: "Start", exact: true });
  await start.scrollIntoViewIfNeeded();
  const covered = await placeOf(q);
  await start.click();
  await expect(q).not.toHaveAttribute("data-covered", "true");
  await expect(q.getByTestId("clock")).toHaveText(new RegExp(`^Quick · ${TIME} left$`));
  if (first.item.key?.kind === "number") await expect(q.getByLabel("Your answer")).toBeFocused();
  else await expect(q.getByRole("radio").first()).toBeFocused();
  expect(await placeOf(q), "where the question stood before Start").toEqual(covered);

  // A reload keeps it started: as if the learner came back minutes over its time, the clock says time is up.
  const sql = testDatabase();
  try {
    await sql`update item_instances set started_at = now() - interval '5 minutes' where id = ${first.instanceId}`;
  } finally {
    await sql.end();
  }
  await page.reload();
  await expect(question(page, first)).not.toHaveAttribute("data-covered", "true");
  await expect(question(page, first).getByTestId("clock")).toHaveText("Time up. A right answer counts half");
  // The clock's longer words never take a second line under the label, which would move the question down.
  expect((await placeOf(question(page, first))).header, "the label's row, time up").toBe(covered.header);
  await answer(page, first, true);
  await expect(question(page, first).getByTestId("timing")).toHaveText(
    new RegExp(`^Right in 5 min( \\d+ s)?\\. Over ${TIME}, so it counts half\\.$`),
  );
  await expect(question(page, first).getByTestId("clock")).toHaveText(
    new RegExp(`^Quick · 5 min( \\d+ s)?, over ${TIME}$`),
  );
  expect((await placeOf(question(page, first))).header, "the label's row, answered over time").toBe(covered.header);
  await expect(question(page, first).getByTestId("solution")).toBeVisible();

  // Answered at once: inside its time, and it says how long it took, as Axiom does.
  await answer(page, second, true);
  await expect(question(page, second).getByTestId("timing")).toHaveText(/^Right in \d+ s\.$/);
  await expect(question(page, second).getByTestId("clock")).toHaveText(/^Quick · answered in \d+ s$/);
});

test("a choice question marks the option chosen, and a right answer after wrong ones gives its own time and does not count", async ({
  page,
}) => {
  await openPractice(page, lesson);
  const s = ofKind("choice");
  expect(isTimedServed(s)).toBe(true);
  const q = () => question(page, s);
  const key = s.item.key!;
  if (key.kind !== "choice") throw new Error("expected a choice");

  // Wrong at once: the clock stops at the first answer, and says it was the first.
  await answer(page, s, false);
  await expect(q().getByTestId("clock")).toHaveText(/^Quick · first answer in \d+ s$/);
  const firstClock = (await q().getByTestId("clock").textContent())!;
  await expect(q().getByTestId("timing")).toHaveCount(0);

  // A reload mid-question keeps the first answer's time.
  await page.reload();
  await expect(q().getByTestId("clock")).toHaveText(firstClock);
  await expect(q().getByTestId("result")).not.toContainText(/Correct|Not yet/);

  // Wrong again, with another option.
  await q()
    .getByRole("radio")
    .nth((key.correct + 2) % key.options)
    .check();
  await q().getByRole("button", { name: "Check", exact: true }).click();
  await expect(q().getByTestId("result")).toContainText("Not yet");
  await expect(q().getByTestId("timing")).toHaveCount(0);

  // Right at last, as if five minutes after Start: the note gives this answer's time, never the first's, and says it does not count.
  const sql = testDatabase();
  try {
    await sql`update item_instances set started_at = now() - interval '5 minutes' where id = ${s.instanceId}`;
  } finally {
    await sql.end();
  }
  await answer(page, s, true);
  await expect(q().getByTestId("timing")).toHaveText(
    /^Right on try 3, 5 min( \d+ s)? after Start\. Only first tries count\.$/,
  );
  await expect(q().getByTestId("clock")).toHaveText(firstClock);
  await expect(q().getByTestId("solution")).toBeVisible();
  await expect(q().getByRole("radio").first()).toBeDisabled();

  // After a reload it is solved, not right first time, and the clock still gives the first answer's time.
  await page.reload();
  await expect(q().getByTestId("solution").getByText("Solved", { exact: true })).toBeVisible();
  await expect(q().getByTestId("clock")).toHaveText(firstClock);
});

test("a maths question takes typed maths, turned into a formula as it is typed", async ({ page }) => {
  await openPractice(page, lesson);
  const s = ofKind("expression");
  const q = question(page, s);
  const field = q.locator("math-field");

  // Start puts the cursor in the field, as in any other answer box, once the field has loaded.
  await uncover(page, s);
  await expect(q.getByTestId("maths-field")).toHaveAttribute("data-status", "ready");
  await expect(field).toBeFocused();

  // Check pressed with nothing typed is not an answer: it is not marked, and costs nothing.
  await q.getByRole("button", { name: "Check", exact: true }).click();
  await expect(q.getByTestId("result")).toContainText("Write an answer first.");
  expect(await attemptsOn(s)).toBe(0);

  await answer(page, s, false);
  expect(await attemptsOn(s)).toBe(1);

  // Enter checks, on a keyboard or the maths keyboard's own key, so Check need not be found under it.
  await field.click();
  await expect(field).toBeFocused();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Backspace");
  await page.keyboard.type(typedMaths((s.item.key as { expected: string }).expected));
  await page.keyboard.press("Enter");
  await expect(q.getByTestId("result")).toContainText("Correct");
  await expect(q.getByTestId("solution")).toBeVisible();
  expect(await attemptsOn(s)).toBe(2);
});

/** How many answers to a question were marked and recorded. */
async function attemptsOn(s: Served): Promise<number> {
  const sql = testDatabase();
  try {
    const [row] = await sql<
      { n: number }[]
    >`select count(*)::int as n from item_attempts where instance_id = ${s.instanceId}`;
    return row.n;
  } finally {
    await sql.end();
  }
}

test("Go to question jumps to the next one left to do", async ({ page }) => {
  await openPractice(page, lesson);
  const link = page.getByTestId("practice-note").getByRole("link", { name: /^Go to (review|question) \d+$/ });
  const href = (await link.getAttribute("href"))!;
  expect(href).toMatch(/^#question-\d+$/);
  await expect(page.locator(href)).not.toHaveAttribute("data-done", "true");
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.locator(href).getByRole("heading", { level: 3 })).toBeInViewport();
});

test("a right answer shows in the lesson's ideas as one being learnt, and on the Map as the lesson started", async ({
  page,
}) => {
  const s = ofKind("number");
  expect(LESSONS[lesson].teaches.map((c) => c.id)).toContain(s.concept);
  await page.goto(`/lessons/${lesson}`);
  await expect(page.getByTestId("lesson-ideas").locator(`[data-concept="${s.concept}"]`)).toContainText(
    /Started|Learnt|Practised/,
  );
  await page.goto("/map");
  await expect(page.getByTestId("map").locator(`[data-lesson="${lesson}"]`)).toContainText(/Started|Complete/);
});

test("the solutions never reach the browser before the question is done", async ({ page }) => {
  const sources: Promise<string>[] = [];
  page.on("response", (response) => {
    const type = response.headers()["content-type"] ?? "";
    if (/javascript|html|x-component/.test(type)) sources.push(response.text().catch(() => ""));
  });
  await openPractice(page, lesson);
  await page.waitForLoadState("networkidle");
  const everything = (await Promise.all(sources)).join("\n");
  expect(everything.length).toBeGreaterThan(1000);

  const done = new Set(
    await questions(page).evaluateAll((nodes) =>
      nodes.filter((n) => n.hasAttribute("data-done")).map((n) => n.getAttribute("data-question")),
    ),
  );
  // What only the answer key holds: each open question's worked solution, in words
  // that no done question's solution shares (two questions on one idea can open alike).
  const shownText = served
    .filter((s) => done.has(s.instanceId))
    .map((s) => s.item.explanation ?? "")
    .join("\n");
  const open = served
    .filter((s) => !done.has(s.instanceId))
    .map((s) => plainRuns(s.item.explanation ?? "").find((run) => !shownText.includes(run)))
    .filter(Boolean);
  expect(open.length).toBeGreaterThan(0);
  for (const words of open) expect(everything).not.toContain(words);
  // Nor does a covered question's prompt, before Start.
  const covered = new Set(
    await questions(page).evaluateAll((nodes) =>
      nodes.filter((n) => n.getAttribute("data-covered") === "true").map((n) => n.getAttribute("data-question")),
    ),
  );
  const seen = served
    .filter((s) => !covered.has(s.instanceId))
    .map((s) => s.item.prompt)
    .join("\n");
  for (const s of served.filter((s) => covered.has(s.instanceId))) {
    const words = plainRuns(s.item.prompt).find((run) => !seen.includes(run));
    if (words) expect(everything).not.toContain(words);
  }
  // A done question's solution is there, so the check above can see one.
  const shown = served
    .filter((s) => done.has(s.instanceId))
    .map((s) => plainRun(s.item.explanation ?? ""))
    .find(Boolean);
  if (shown) expect(everything).toContain(shown);
});

test("passes axe with marks, hints and solutions showing", async ({ page }) => {
  await openPractice(page, lesson);
  // One still open: earlier tests in this file answered some, the timed questions' test among them.
  const finished = new Set(
    await questions(page).evaluateAll((nodes) =>
      nodes.filter((n) => n.hasAttribute("data-done")).map((n) => n.getAttribute("data-question")),
    ),
  );
  const done = new Set([...KINDS.map((kind) => ofKind(kind).instanceId), ...finished]);
  const open = own().find(
    (s) => !done.has(s.instanceId) && (s.item.key?.kind === "number" || s.item.key?.kind === "choice"),
  );
  if (open) {
    await answer(page, open, false);
    await question(page, open).getByRole("button", { name: "Hint", exact: true }).click();
    await expect(question(page, open).getByRole("list", { name: "Hints" })).toBeVisible();
  }
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual(
    [],
  );

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
