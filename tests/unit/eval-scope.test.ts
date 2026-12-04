/**
 * What CI's evals must check on a change (scripts/eval-scope.mjs), as in
 * Axiom: everything when the grader or the tutor changes, the anchors of a
 * changed lesson or capstone with written answers, and nothing otherwise.
 */
import { describe, expect, it } from "vitest";
import { scope } from "@/scripts/eval-scope.mjs";

const files: Record<string, string> = {
  "content/lessons/num-primes/questions.ts": 'export const q = [proof({ id: "p" })];',
  "content/lessons/py-for/questions.ts": "export const q = [short({})];",
  "content/capstones/maths-1.ts": "parts: [{ answer: { genre: 'proof', rubric: [] } }]",
  "content/capstones/python-1.ts": "parts: [{ answer: { tests: '' } }]",
};
const read = (f: string) => files[f] ?? null;

describe("the evals' scope", () => {
  it("re-grades every anchor when the grader, its rubric or its model route changes", () => {
    for (const f of ["lib/assess/grade.ts", "engine/assess/rubric.ts", "lib/capstone/grade.ts", "lib/ai/models.ts"]) {
      expect(scope("grader", [f], read)).toEqual({ needed: true, all: true, items: [] });
    }
  });

  it("re-grades only the anchors of a changed lesson or capstone with written answers", () => {
    expect(
      scope(
        "grader",
        [
          "content/lessons/num-primes/questions.ts",
          "content/lessons/py-for/questions.ts",
          "content/capstones/maths-1.ts",
          "content/capstones/python-1.ts",
        ],
        read,
      ),
    ).toEqual({ needed: true, all: false, items: ["lesson:num-primes", "capstone:maths-1"] });
  });

  it("runs both tutor evals when the tutor or its evals change, and never for content", () => {
    for (const f of ["lib/tutor/guard.ts", "lib/tutor/prompts.ts", "tests/eval/tutor-intent.eval.ts"]) {
      expect(scope("tutor", [f], read)).toMatchObject({ needed: true, all: true });
    }
    expect(scope("tutor", ["content/lessons/num-primes/questions.ts"], read).needed).toBe(false);
  });

  it("needs nothing for a change elsewhere, and everything when there is no base to compare", () => {
    expect(scope("grader", ["app/page.tsx", "README.md"], read).needed).toBe(false);
    expect(scope("tutor", ["app/page.tsx"], read).needed).toBe(false);
    expect(scope("grader", null, read)).toEqual({ needed: true, all: true, items: [] });
    expect(scope("tutor", null, read)).toMatchObject({ needed: true, all: true });
  });
});
