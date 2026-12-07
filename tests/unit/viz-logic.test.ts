import { describe, expect, it } from "vitest";
import { parseFormula, type Formula } from "@/engine/assess/logic/formula";
import { letters } from "@/engine/assess/logic/truth-table";
import {
  ARGUMENTS,
  argumentRows,
  compare,
  DOMAIN,
  FORMS,
  PAIRS,
  PREDICATES,
  PROOFS,
  proofIsSound,
  quantifiedPython,
  quantify,
  TABLE_SENTENCES,
  tableOf,
} from "@/lib/viz/logic";
import { hasPython, runPython } from "./support/python";

/**
 * The logic lessons' visuals against Python, which has its own not, and,
 * or and ==: every column of every truth table, every pair compared, every
 * argument's rows, and every quantified statement over the grid, worked out
 * by Python with itertools.product, all and any. Each proof the proof visual
 * steps through passes the checker that marks the learner's proofs.
 */

/** A sentence as a Python expression over booleans named by its letters. */
function py(f: Formula): string {
  switch (f.kind) {
    case "atom":
      return f.name;
    case "bottom":
      return "False";
    case "not":
      return `(not ${py(f.arg)})`;
    case "and":
      return `(${py(f.left)} and ${py(f.right)})`;
    case "or":
      return `(${py(f.left)} or ${py(f.right)})`;
    case "implies":
      return `((not ${py(f.left)}) or ${py(f.right)})`;
    case "iff":
      return `(${py(f.left)} == ${py(f.right)})`;
  }
}

/** A Python list of the sentence's values in table order, over the given letters. */
const pyColumn = (f: Formula, names: string[]) =>
  `[${py(f)} for (${names.join(", ")},) in itertools.product([True, False], repeat=${names.length})]`;

describe("the proofs the proof visual steps through", () => {
  for (const proof of PROOFS) {
    it(`${proof.name} is a complete, correct proof`, () => {
      expect(proofIsSound(proof)).toEqual({ complete: true, issues: [] });
    });
  }
});

describe("the quantifier grid", () => {
  it("reads each row or column as the form says", () => {
    const lt = PREDICATES[0].holds;
    expect(quantify("∀x ∃y", lt).truth).toBe(false);
    expect(quantify("∀y ∃x", (x, y) => x <= y).truth).toBe(true);
    expect(quantify("∃y ∀x", (x, y) => x <= y).truth).toBe(true);
    expect(quantify("∃x ∀y", (x, y) => x <= y).truth).toBe(true);
    expect(quantify("∃x ∀y", lt).truth).toBe(false);
    expect(DOMAIN).toEqual([1, 2, 3, 4]);
  });
});

describe.skipIf(!hasPython && !process.env.CI)("the logic visuals against Python", () => {
  it("builds every truth table column as Python works it out", () => {
    const jobs = TABLE_SENTENCES.flatMap((sentence) => {
      const table = tableOf(sentence);
      return table.columns.map((column) => ({
        expected: column.values,
        job: { code: "import itertools", value: pyColumn(parseFormula(column.label), table.names) },
      }));
    });
    const results = runPython(jobs.map((j) => j.job));
    results.forEach((r, i) => expect(r.value, jobs[i].job.value).toEqual({ ok: true, json: jobs[i].expected }));
  });

  it("compares every pair row by row as Python does", () => {
    const jobs = PAIRS.map(({ a, b }) => {
      const result = compare(a, b);
      const fa = parseFormula(a);
      const fb = parseFormula(b);
      const names = letters(fa, fb);
      return {
        expected: [result.left, result.right, result.equivalent],
        value: `[${pyColumn(fa, names)}, ${pyColumn(fb, names)}, ${pyColumn(fa, names)} == ${pyColumn(fb, names)}]`,
      };
    });
    const results = runPython(jobs.map((j) => ({ code: "import itertools", value: j.value })));
    results.forEach((r, i) => expect(r.value, PAIRS[i].name).toEqual({ ok: true, json: jobs[i].expected }));
  });

  it("finds every argument's counterexamples as Python does", () => {
    const jobs = ARGUMENTS.map(({ premises, conclusion }) => {
      const fs = premises.map(parseFormula);
      const c = parseFormula(conclusion);
      const names = letters(...fs, c);
      const all = fs.map(py).join(" and ");
      const value = `[(${all}) and not ${py(c)} for (${names.join(", ")},) in itertools.product([True, False], repeat=${names.length})]`;
      return { expected: argumentRows(premises, conclusion).map((r) => r.counterexample), value };
    });
    const results = runPython(jobs.map((j) => ({ code: "import itertools", value: j.value })));
    results.forEach((r, i) => expect(r.value, ARGUMENTS[i].name).toEqual({ ok: true, json: jobs[i].expected }));
  });

  it("works out every quantified statement over the grid as Python's all and any do", () => {
    const cases = PREDICATES.flatMap((p) => FORMS.map((form) => ({ p, form })));
    const results = runPython(cases.map(({ p, form }) => ({ code: "", value: quantifiedPython(form, p.python) })));
    results.forEach((r, i) => {
      const { p, form } = cases[i];
      expect(r.value, `${form} ${p.name}`).toEqual({ ok: true, json: quantify(form, p.holds).truth });
    });
  });

  it("says which arguments are valid as the lessons name them", () => {
    const valid = ARGUMENTS.filter((a) => !argumentRows(a.premises, a.conclusion).some((r) => r.counterexample));
    expect(valid.map((a) => a.name)).toEqual([
      "Modus ponens",
      "Modus tollens",
      "Disjunctive syllogism",
      "Hypothetical syllogism",
    ]);
    const equivalent = PAIRS.filter((p) => compare(p.a, p.b).equivalent).map((p) => p.name);
    expect(equivalent).toEqual(["Contrapositive", "As an or", "De Morgan", "Not if"]);
  });
});
