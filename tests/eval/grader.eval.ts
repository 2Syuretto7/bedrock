/**
 * The grader must agree with every anchored answer before a change to it
 * merges, as in Axiom. For each anchor of every proof in the bank and every
 * written capstone part, the real grader (with its second opinion, exactly as
 * the learner meets it) must:
 *
 * - give the same verdict, right or not yet;
 * - point at the anchor's failing line, when the anchor names one, and at no
 *   line when the anchor is right;
 * - score every criterion within one point of the anchor.
 *
 *   ANTHROPIC_API_KEY=... npm run eval:grader
 *   EVAL_ITEMS=int-proof-order-flips npm run eval:grader
 *   EVAL_ITEMS=lesson:num-primes,capstone:maths-1 npm run eval:grader
 *
 * EVAL_ITEMS names bank templates, lesson:<id> for every proof in a lesson's
 * bank, or capstone:<id> for a capstone's written parts. CI passes the
 * lessons and capstones a change touches (scripts/eval-scope.mjs).
 *
 * Capstone parts are graded on the capstone route, as the learner meets them.
 * Each anchor costs roughly USD 0.05 to 0.20 to grade, a capstone part more:
 * every anchor (about 180) comes to roughly USD 20 to 35.
 * Spending is added up here, never written to Bedrock's database.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { BANK, BANKS } from "@/content/bank";
import { CAPSTONES } from "@/content/capstones";
import { isCodePart, type WrittenPart } from "@/content/capstones/types";
import { rubricVerdict } from "@/engine/assess/rubric";
import { isWritten, type Anchor, type RubricLine } from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { gradeWritten, type GradeRequest } from "@/lib/assess/grade";
import { partRequest } from "@/lib/capstone/grade";
import { cell, realDeps } from "./support";

const deps = realDeps("eval:grader");

/** Only these, when given: bank template ids, lesson:<id>, or capstone:<id> for a capstone's written parts. */
const only = process.env.EVAL_ITEMS?.split(",")
  .map((f) => f.trim())
  .filter(Boolean);
const lessonOf = new Map(Object.entries(BANKS).flatMap(([lesson, templates]) => templates.map((t) => [t.id, lesson])));
const wanted = (id: string) =>
  !only?.length || only.includes(id) || (lessonOf.has(id) && only.includes(`lesson:${lessonOf.get(id)}`));
/** Every anchor, unless EVAL_MAX_ANCHORS caps a quick run by hand. CI never sets it. */
const limit = Number(process.env.EVAL_MAX_ANCHORS ?? Infinity);

type Case = { id: string; rubric: RubricLine[]; request: GradeRequest; anchor: Anchor };

const cases: Case[] = [
  // Every proof in the bank, as a lesson serves it.
  ...BANK.filter((t) => t.proof && wanted(t.id)).flatMap((t) => {
    const item = t.make(seeded(0));
    if (!isWritten(item)) return [];
    return item.anchors.map((anchor) => ({
      id: t.id,
      rubric: item.rubric,
      request: { item, text: anchor.answer },
      anchor,
    }));
  }),
  // Every written capstone part, on the capstone route.
  ...CAPSTONES.filter((c) => wanted(`capstone:${c.id}`)).flatMap((capstone) =>
    capstone.parts
      .filter((part): part is WrittenPart => !isCodePart(part))
      .flatMap((part) =>
        part.anchors.map((anchor) => ({
          id: `${capstone.id}/${part.id}`,
          rubric: part.answer.rubric,
          request: partRequest(capstone, part, anchor.answer),
          anchor,
        })),
      ),
  ),
];
// Past a cap, an even spread across items and anchors.
const step = Number.isFinite(limit) ? Math.max(1, Math.ceil(cases.length / limit)) : 1;
const chosen = cases.filter((_, i) => i % step === 0);

const rows: string[] = [];

afterAll(() => {
  const report = [
    `# Grader eval`,
    ``,
    `${chosen.length} of ${cases.length} anchors graded, USD ${deps.spent().toFixed(2)} in all.`,
    ``,
    `| Item | Anchor | Expected | Got | Line expected | Line got | Criteria (anchor → grader) |`,
    `| --- | --- | --- | --- | --- | --- | --- |`,
    ...rows,
    ``,
  ].join("\n");
  mkdirSync("eval-results", { recursive: true });
  writeFileSync("eval-results/grader.md", report);
  process.stdout.write(`\n${report}\n`);
});

describe.concurrent("the grader agrees with the anchored answers", () => {
  it.skipIf(chosen.length > 0)("has anchors to grade", () => {
    throw new Error("No written questions in scope.");
  });

  for (const { id, rubric, request, anchor } of chosen) {
    it(`${id}: ${anchor.label}`, async () => {
      const expected = rubricVerdict(
        rubric.map((r) => anchor.scores[r.criterion]),
        anchor.failsAt,
      );
      const grading = await gradeWritten(deps, request);
      const g = grading.shown;
      const criteria = g.criteria.map((c) => `${c.id} ${anchor.scores[c.id]}→${c.score}`).join(", ");
      rows.push(
        `| ${id} | ${cell(anchor.label)} | ${expected ? "right" : "not yet"} | ${g.correct ? "right" : "not yet"}${grading.flagged ? " (flagged)" : ""} | ${anchor.failsAt ?? "none"} | ${g.failure?.line ?? "none"} | ${criteria} |`,
      );

      expect(g.correct, `verdict on "${anchor.label}": ${g.summary}`).toBe(expected);
      if (anchor.failsAt !== null)
        expect(g.failure?.line, `failing line: ${g.failure?.why ?? "none given"}`).toBe(anchor.failsAt);
      else if (expected) expect(g.failure, "a right answer has no failing line").toBeNull();
      for (const c of g.criteria) {
        expect(
          Math.abs(c.score - anchor.scores[c.id]),
          `${c.id}: anchor ${anchor.scores[c.id]}, grader ${c.score} (${c.reason})`,
        ).toBeLessThanOrEqual(1);
      }
    });
  }
});
