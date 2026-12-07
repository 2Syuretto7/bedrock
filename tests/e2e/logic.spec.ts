import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import type { ProofLine } from "@/engine/assess/logic/fitch";
import { parseFormula } from "@/engine/assess/logic/formula";
import { entails } from "@/engine/assess/logic/truth-table";
import { answer, laneFor, question, startQuestions, writeProof, type Served } from "./support/practice";

/**
 * Axiom's logic tools in a lesson, as a learner uses them: a Fitch proof
 * written line by line in the proof editor and checked by the checker, a
 * truth table filled in a row at a time, and an argument judged valid or
 * invalid, with the row that shows it when it is invalid. Each is wrong
 * first, which leaves the question open, then right. Each screen size
 * works in a logic lesson of its own (`laneFor`): proofs on a phone, where
 * the editor is narrowest, arguments on a tablet and truth tables on a
 * laptop.
 */

const isFitch = (s: Served) => s.item.question.kind === "fitch";
const model = (s: Served) => s.item.solution as unknown as ProofLine[];
const premisesOf = (s: Served) => (s.item.question.kind === "fitch" ? s.item.question.premises.length : 0);
/** A proof whose first line after the premises is an assumption: it starts on the editor's blank line. */
const opensWithSubproof = (s: Served) => isFitch(s) && model(s)[premisesOf(s)]?.rule === "AS";

async function fits(page: Page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over, "the page scrolls sideways").toBeLessThanOrEqual(0);
}

async function axe(page: Page) {
  const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(scan.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

test("a Fitch proof: one that skips its steps is marked at the line that fails, and the proof itself is correct", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile", "Proofs are written on a phone, where the editor is narrowest.");
  const lesson = laneFor("logic", info);
  const served = await startQuestions(page, lesson, (own) => own.some(opensWithSubproof));
  const proof = served.find(opensWithSubproof)!;
  const q = question(page, proof);
  await q.scrollIntoViewIfNeeded();
  await expect(q).toContainText("Slow · take your time");

  // The editor opens with the premises and a line to write on.
  const premises = premisesOf(proof);
  await expect(q.getByRole("button", { name: /^Remove line \d+$/ })).toHaveCount(premises + 1);

  // The goal by reiteration: not yet, with the line that fails marked.
  await writeProof(page, proof, false);
  await expect(q).not.toHaveAttribute("data-done", "true");
  await expect(q.getByLabel(`Line ${premises + 1} sentence`)).toHaveAttribute("aria-invalid", "true");
  await fits(page);

  // The learner clears the wrong line and writes the proof. Its first step is an assumption, so
  // Open subproof turns the cleared line into it, rather than leave a blank line above it.
  const first = premises + 1;
  await q.getByLabel(`Line ${first} sentence`).fill("");
  await q.getByLabel(`Line ${first} rule`).selectOption("");
  await q.getByLabel(`Line ${first} cites`).fill("");
  await writeProof(page, proof, true);
  await expect(q).toHaveAttribute("data-done", "true");
  await expect(q.getByLabel(`Line ${first} rule`)).toHaveValue("AS");
  await expect(q.getByLabel(/^Line \d+ sentence$/)).toHaveCount(model(proof).length);
  await fits(page);

  // Any other proof in the set, written straight off from the line the editor opens with.
  for (const other of served.filter((s) => isFitch(s) && s !== proof)) {
    await writeProof(page, other, true);
    await expect(question(page, other)).toHaveAttribute("data-done", "true");
  }
  await fits(page);
  await axe(page);
});

test("an argument: the wrong verdict is not yet right, and the right one with its counterexample is", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "tablet", "Arguments are judged on a tablet.");
  const lesson = laneFor("logic", info);
  const invalid = (s: Served) =>
    s.item.key?.kind === "validity" &&
    !entails(s.item.key.premises.map(parseFormula), parseFormula(s.item.key.conclusion)).valid;
  const served = await startQuestions(page, lesson, (own) => own.some(invalid));
  for (const s of served.filter((t) => t.slot !== null && t.item.key?.kind === "validity")) {
    await answer(page, s, false);
    await expect(question(page, s)).not.toHaveAttribute("data-done", "true");
    await answer(page, s, true);
    await expect(question(page, s)).toHaveAttribute("data-done", "true");
  }
  await fits(page);
  await axe(page);
});

test("a truth table: every row flipped is not yet right, and the right column is", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Truth tables are filled in on a laptop.");
  const lesson = laneFor("logic", info);
  const table = (s: Served) => s.item.key?.kind === "truth-table";
  const served = await startQuestions(page, lesson, (own) => own.some(table));
  for (const s of served.filter((t) => t.slot !== null && table(t))) {
    await answer(page, s, false);
    await expect(question(page, s)).not.toHaveAttribute("data-done", "true");
    await answer(page, s, true);
    await expect(question(page, s)).toHaveAttribute("data-done", "true");
  }
  await fits(page);
  await axe(page);
});
