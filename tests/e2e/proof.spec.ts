import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { testDatabase } from "./support/owner";
import { isProof, laneFor, numberOf, question, startQuestions, type Served } from "./support/practice";

/**
 * Proofs, graded as Axiom grades them: written in words with maths between
 * dollar signs, marked against a rubric by a grader that names the first
 * line where the reasoning fails, with a second grading when the first is
 * unsure and a flag when the two disagree, and one fresh grading on appeal.
 * After three different attempts the tutor offers a worked example of a
 * question like it. The grader is a stand-in (tests/support/mock-anthropic.mjs):
 * it passes the reference proof, finds a gap at line 2 in anything else,
 * disagrees with itself over an answer that says "borderline", and passes
 * an appeal whose note says "look again".
 */

test.describe.configure({ mode: "serial" });

/** A proof written as a LaTeX document, as a learner might paste it from their own editor. */
const LATEX_DOCUMENT = String.raw`\documentclass{article}
\usepackage{amsmath, amsthm}

\begin{document}

\begin{proof}
Assume
\[
N = d_{n-1} \cdot 10^{n-1} + \cdots + d_1 \cdot 10^{1} + d_0 \cdot 10^{0}.
\]
Multiplying both sides by $10$, we obtain
\[
10N = d_{n-1} \cdot 10^{n} + \cdots + d_1 \cdot 10^{2} + d_0 \cdot 10^{1} + 0 \cdot 10^{0}.
\]
\end{proof}

\end{document}`;

let lesson: string;
/** The proof the current test works on. */
let proof: Served;

const box = (page: Page) => question(page, proof).getByLabel("Your proof");
const result = (page: Page) => question(page, proof).getByTestId("result");

/** The longest stretch of plain words in the reference proof: what would show if it reached the page. */
function reference(s: Served): string {
  const run = (s.item.solution ?? "").match(/[A-Za-z][A-Za-z ,.]{29,}/g)?.sort((a, b) => b.length - a.length)[0];
  if (!run) throw new Error(`${s.templateId} has no plain words in its reference proof to look for`);
  return run;
}

/** Starts a fresh set on the lesson and returns its proof: every set with slow questions carries one. */
async function freshProof(page: Page): Promise<Served> {
  const served = await startQuestions(page, lesson, (own) => own.some(isProof));
  const proofs = served.filter(isProof);
  expect(proofs).toHaveLength(1);
  return proofs[0];
}

async function write(page: Page, text: string) {
  await box(page).fill(text);
  await question(page, proof).getByRole("button", { name: "Check", exact: true }).click();
}

test.beforeAll(async ({}, info) => {
  lesson = laneFor("proof", info);
  const sql = testDatabase();
  try {
    await sql`delete from tutor_messages where lesson_id = ${lesson}`;
  } finally {
    await sql.end();
  }
});

test("a proof sits in the lesson with its rubric, a box to write in and a numbered preview", async ({ page }) => {
  proof = await freshProof(page);
  const q = question(page, proof);
  await expect(q).toContainText("Slow · take your time");
  const criteria = proof.item.question.kind === "written" ? proof.item.question.criteria : [];
  expect(criteria.length).toBeGreaterThanOrEqual(2);
  await expect(q).toContainText(`Marked on: ${criteria.join(" · ")}.`);

  // The reference proof is not on the page, nor in what the page was sent, until the question is done.
  expect(await page.content()).not.toContain(reference(proof));

  // Words, with maths between dollar signs: the preview numbers the lines as the grader will, blank ones left out.
  await box(page).fill("Let $x = 2$.\n\nThen $x^2 = 4$.");
  const preview = q.getByRole("region", { name: "Preview" }).getByRole("listitem");
  await expect(preview).toHaveCount(2);
  await expect(preview.nth(0)).toContainText("1");
  await expect(preview.nth(1).locator(".katex")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // A whole LaTeX document: its preamble is no step, each display is one, and every formula is typeset.
  await box(page).fill(LATEX_DOCUMENT);
  await expect(preview).toHaveCount(4);
  await expect(preview.nth(0)).toHaveText(/^1\s*Assume$/);
  await expect(preview.nth(1).locator(".katex-display")).toHaveCount(1);
  await expect(preview.nth(2)).toContainText("Multiplying both sides by");
  await expect(preview.nth(3).locator(".katex-display")).toHaveCount(1);
  const region = q.getByRole("region", { name: "Preview" });
  await expect(region.locator(".katex-error")).toHaveCount(0);
  for (const source of ["documentclass", "usepackage", "begin{", "\\cdot", "\\["]) {
    expect(await region.evaluate((el) => (el as HTMLElement).innerText)).not.toContain(source);
  }
  // A display wider than a phone scrolls on its own; the page never does.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const axe = await new AxeBuilder({ page })
    .include('[aria-label="Preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
});

test("a proof with a gap is not yet right: the failing line is marked, with the rubric's marks", async ({ page }) => {
  await page.goto(`/lessons/${lesson}`);
  await write(page, "A first step.\nA second step.\nSo it holds.");
  await expect(result(page)).toContainText("Not yet");
  await expect(result(page)).toContainText("The proof has a gap.");
  const q = question(page, proof);
  const failing = q.getByTestId("failing-line");
  await expect(failing).toContainText("A second step.");
  await expect(failing).toContainText("Unjustified step");
  await expect(failing).toContainText("This line needs a reason");
  const criteria = q.getByTestId("criteria");
  await expect(criteria).toContainText("1 of 2");
  await expect(criteria).toContainText("0 of 2");
  await expect(box(page)).toHaveAttribute("aria-invalid", "true");
  await expect(q.getByTestId("grading-flagged")).toHaveCount(0);

  // The grading is kept: it is there after a reload, with the answer it marked.
  await page.reload();
  await expect(question(page, proof).getByTestId("failing-line")).toContainText("A second step.");
  await expect(box(page)).toHaveValue("A first step.\nA second step.\nSo it holds.");
});

test("I think this is right asks once for a fresh grading, which can raise the mark", async ({ page }) => {
  await page.goto(`/lessons/${lesson}`);
  const q = question(page, proof);
  await q.getByRole("button", { name: "I think this is right" }).click();
  await q.getByLabel("What did the grader miss? (optional)").fill("Please look again at line 2.");
  await q.getByRole("button", { name: "Ask for a fresh grading" }).click();
  await expect(q.getByTestId("appeal-raised")).toBeVisible();
  await expect(result(page)).toContainText("Correct");
  await expect(q).toHaveAttribute("data-done", "true");
  await expect(q.getByTestId("failing-line")).toHaveCount(0);
  await expect(q.getByRole("button", { name: "I think this is right" })).toHaveCount(0);
  // Solved, the reference proof is the learner's to read.
  await expect(q.getByTestId("solution")).toContainText(reference(proof));
});

test("two gradings that disagree are flagged, and the lower one shows", async ({ page }) => {
  proof = await freshProof(page);
  await write(page, `This is borderline in ${lesson}.\nIt has two lines.`);
  const q = question(page, proof);
  await expect(result(page)).toContainText("Not yet");
  await expect(q.getByTestId("grading-flagged")).toContainText("Two gradings disagreed. You see the lower mark.");
  await expect(q.getByRole("button", { name: "I think this is right" })).toBeVisible();

  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual(
    [],
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // A proof that follows is right, and shows the reference proof beside it.
  await write(page, proof.item.solution ?? "");
  await expect(result(page)).toContainText("Correct");
  await expect(q.getByTestId("solution")).toContainText(reference(proof));
  await expect(q.getByTestId("failing-line")).toHaveCount(0);
  await expect(q.getByTestId("grading-flagged")).toHaveCount(0);
});

test("after three different attempts, the tutor offers a worked example; after three gradings, the solution", async ({
  page,
}) => {
  proof = await freshProof(page);
  const q = question(page, proof);
  for (const n of ["one", "two", "three"]) {
    await write(page, `Attempt ${n}.\nA step with no reason.`);
    await expect(result(page)).toContainText("Not yet");
    await expect(q.getByTestId("failing-line")).toContainText("A step with no reason.");
  }
  // A fourth is not graded: the solution is the way on.
  await write(page, "Attempt four.\nAnother step.");
  await expect(q.getByText("No gradings left. Show the solution to move on.")).toBeVisible();

  const number = await numberOf(q);
  await q.getByRole("button", { name: "Ask the tutor about this question" }).click();
  const panel = page.getByRole("dialog", { name: "Tutor" });
  await expect(panel).toBeVisible();
  await expect(page.getByTestId("tutor-mode")).toHaveText(
    new RegExp(`^Question ${number} of \\d+\\. Hints, never the answer, until you solve it\\.$`),
  );
  // The tutor reads the proof as it stands in its box, so "am I close?" needs no pasting.
  const message = panel.getByLabel("Your message to the tutor");
  await message.fill("Am I close?");
  const sent = page.waitForRequest((r) => r.url().endsWith("/api/tutor") && r.method() === "POST");
  await message.press("Enter");
  expect(((await sent).postDataJSON() as { work: string | null }).work).toBe("Attempt four.\nAnother step.");
  await expect(panel.getByRole("status")).toHaveText("The tutor replied.");
  await panel.getByRole("button", { name: "Show me a worked example" }).click();
  const example = panel.locator('[data-kind="worked_example"]');
  await expect(example).toContainText("Worked example · a question like yours");
  await expect(example).toContainText("Worked solution");
  await expect(panel.getByRole("button", { name: "Show me a worked example" })).toHaveCount(0);

  if (page.viewportSize()!.width < 1024) {
    await panel.getByRole("button", { name: "Close the tutor" }).click();
    await expect(panel).toHaveCount(0);
  }
  await q.getByRole("button", { name: "Show solution" }).click();
  await expect(q.getByTestId("solution")).toContainText("Worked solution");
  await expect(q).toHaveAttribute("data-done", "true");
});
