/**
 * What the logic lessons' visuals show, worked out with the same parser,
 * truth tables and proof checker that mark the questions
 * (engine/assess/logic/), so a visual and a marked answer never disagree:
 * truth tables a column at a time, pairs of sentences compared row by row,
 * arguments with their counterexamples, proofs a line at a time, and
 * quantified statements over a small grid. tests/unit/viz-logic.test.ts
 * checks them, the grid against Python's all and any.
 */
import { checkProof, type ProofLine } from "@/engine/assess/logic/fitch";
import { type Formula, parseFormula, printFormula } from "@/engine/assess/logic/formula";
import { evaluate, letters, rows, type Valuation } from "@/engine/assess/logic/truth-table";

/** A sentence as the lessons print it, with ¬ ∧ ∨ → ↔. */
export const shown = (sentence: string) => printFormula(parseFormula(sentence));

export type Column = { label: string; values: boolean[] };

/** Every part of a sentence, smallest first, each once: its letters, then each compound part built from them. */
function parts(f: Formula, out: Formula[] = []): Formula[] {
  if (f.kind === "not") parts(f.arg, out);
  else if (f.kind !== "atom" && f.kind !== "bottom") {
    parts(f.left, out);
    parts(f.right, out);
  }
  const label = printFormula(f);
  if (f.kind !== "atom" && !out.some((g) => printFormula(g) === label)) out.push(f);
  return out;
}

/** A sentence's truth table: its letters' columns in the usual order (T first), then a column for each compound part. */
export function tableOf(sentence: string): { names: string[]; rows: Valuation[]; columns: Column[] } {
  const f = parseFormula(sentence);
  const names = letters(f);
  const valuations = rows(names);
  const columns = [
    ...names.map((n) => ({ label: n, values: valuations.map((v) => v[n]) })),
    ...parts(f).map((g) => ({ label: printFormula(g), values: valuations.map((v) => evaluate(g, v)) })),
  ];
  return { names, rows: valuations, columns };
}

/** How a column is worked out from the columns before it, by its main connective. */
export function describeColumn(label: string): string {
  const f = parseFormula(label);
  const side = (g: Formula) => printFormula(g, "unicode", false);
  switch (f.kind) {
    case "atom":
    case "bottom":
      return `${label} is a letter: its column runs through every way of making the letters true or false.`;
    case "not":
      return `${label} is true exactly where ${side(f.arg)} is false.`;
    case "and":
      return `${label} is true only where ${side(f.left)} and ${side(f.right)} are both true.`;
    case "or":
      return `${label} is true where ${side(f.left)} or ${side(f.right)} is true, or both, and false only where both are false.`;
    case "implies":
      return `${label} is false only where ${side(f.left)} is true and ${side(f.right)} is false, and true everywhere else.`;
    case "iff":
      return `${label} is true where ${side(f.left)} and ${side(f.right)} have the same value.`;
  }
}

/** The sentences the truth table visual builds, a column at a time. */
export const TABLE_SENTENCES = ["~P | Q", "~(P & Q)", "(P | Q) & ~Q", "(P & Q) -> (P | Q)", "(P & Q) | ~R"] as const;

/** Two sentences compared row by row, over the letters of both. */
export function compare(a: string, b: string) {
  const fa = parseFormula(a);
  const fb = parseFormula(b);
  const names = letters(fa, fb);
  const valuations = rows(names);
  const left = valuations.map((v) => evaluate(fa, v));
  const right = valuations.map((v) => evaluate(fb, v));
  const differ = valuations.map((_, i) => left[i] !== right[i]);
  return { names, rows: valuations, left, right, differ, equivalent: !differ.some(Boolean) };
}

/** The pairs the equivalence visual compares: some equivalent, some the mistakes they are confused with. */
export const PAIRS: ReadonlyArray<{ name: string; a: string; b: string }> = [
  { name: "Contrapositive", a: "P -> Q", b: "~Q -> ~P" },
  { name: "Converse", a: "P -> Q", b: "Q -> P" },
  { name: "Inverse", a: "P -> Q", b: "~P -> ~Q" },
  { name: "As an or", a: "P -> Q", b: "~P | Q" },
  { name: "De Morgan", a: "~(P & Q)", b: "~P | ~Q" },
  { name: "Not De Morgan", a: "~(P & Q)", b: "~P & ~Q" },
  { name: "Not if", a: "~(P -> Q)", b: "P & ~Q" },
];

/** An argument's letters, in table order. */
export const lettersOfArgument = (premises: string[], conclusion: string) =>
  letters(...premises.map(parseFormula), parseFormula(conclusion));

/** An argument's rows: each premise's value and the conclusion's, and which rows are counterexamples. */
export function argumentRows(premises: string[], conclusion: string) {
  const fs = premises.map(parseFormula);
  const c = parseFormula(conclusion);
  const names = letters(...fs, c);
  return rows(names).map((v) => {
    const values = fs.map((f) => evaluate(f, v));
    const result = evaluate(c, v);
    const allTrue = values.every(Boolean);
    return { valuation: v, premises: values, conclusion: result, allTrue, counterexample: allTrue && !result };
  });
}

/** The arguments the validity visual tests: the valid forms and the fallacies that look like them. */
export const ARGUMENTS: ReadonlyArray<{ name: string; premises: string[]; conclusion: string }> = [
  { name: "Modus ponens", premises: ["P -> Q", "P"], conclusion: "Q" },
  { name: "Affirming the consequent", premises: ["P -> Q", "Q"], conclusion: "P" },
  { name: "Modus tollens", premises: ["P -> Q", "~Q"], conclusion: "~P" },
  { name: "Denying the antecedent", premises: ["P -> Q", "~P"], conclusion: "~Q" },
  { name: "Disjunctive syllogism", premises: ["P | Q", "~P"], conclusion: "Q" },
  { name: "Hypothetical syllogism", premises: ["P -> Q", "Q -> R"], conclusion: "P -> R" },
];

export type ProofStep = { line: ProofLine; why: string };

/** A proof the proof visual steps through, a line at a time, each line with why it is allowed. */
export type ShownProof = { name: string; premises: string[]; goal: string; steps: ProofStep[] };

const step = (depth: number, formula: string, rule: string, cites: string, why: string): ProofStep => ({
  line: { depth, formula, rule, cites },
  why,
});

export const PROOFS: ReadonlyArray<ShownProof> = [
  {
    name: "A chain of ifs",
    premises: ["P -> Q", "Q -> R"],
    goal: "P -> R",
    steps: [
      step(0, "P -> Q", "PR", "", "A premise: given, so it needs no reason."),
      step(0, "Q -> R", "PR", "", "The second premise."),
      step(1, "P", "AS", "", "To show P → R, assume P in a subproof, and aim for R."),
      step(1, "Q", "→E", "1, 3", "From P → Q and P, conclude Q."),
      step(1, "R", "→E", "2, 4", "From Q → R and Q, conclude R: the subproof has reached its aim."),
      step(0, "P -> R", "→I", "3-5", "A subproof from the assumption P to R gives P → R, and closes it."),
    ],
  },
  {
    name: "Swapping an and",
    premises: ["P & Q"],
    goal: "Q & P",
    steps: [
      step(0, "P & Q", "PR", "", "The premise."),
      step(0, "P", "∧E", "1", "From a conjunction, either part follows."),
      step(0, "Q", "∧E", "1", "And so does the other part."),
      step(0, "Q & P", "∧I", "3, 2", "Two lines give their conjunction, in either order."),
    ],
  },
  {
    name: "Modus tollens from the rules",
    premises: ["P -> Q", "~Q"],
    goal: "~P",
    steps: [
      step(0, "P -> Q", "PR", "", "The first premise."),
      step(0, "~Q", "PR", "", "The second premise."),
      step(1, "P", "AS", "", "To show ¬P, assume P and aim for a contradiction."),
      step(1, "Q", "→E", "1, 3", "From P → Q and P, conclude Q."),
      step(1, "⊥", "¬E", "4, 2", "Q and ¬Q together give ⊥, a contradiction."),
      step(0, "~P", "¬I", "3-5", "An assumption that leads to ⊥ is false: ¬P, and the subproof closes."),
    ],
  },
  {
    name: "Proof by cases",
    premises: ["P | Q", "P -> R", "Q -> R"],
    goal: "R",
    steps: [
      step(0, "P | Q", "PR", "", "The first premise: one of P and Q holds, and we do not know which."),
      step(0, "P -> R", "PR", "", "The second premise."),
      step(0, "Q -> R", "PR", "", "The third premise."),
      step(1, "P", "AS", "", "The first case: assume P."),
      step(1, "R", "→E", "2, 4", "Then R."),
      step(1, "Q", "AS", "", "The second case, in a subproof of its own: assume Q."),
      step(1, "R", "→E", "3, 6", "Then R again."),
      step(0, "R", "∨E", "1, 4-5, 6-7", "R follows in both cases, and one of the cases holds, so R."),
    ],
  },
];

/** Whether a shown proof is right, line by line, by the checker that marks the learner's proofs. */
export function proofIsSound(proof: ShownProof) {
  return checkProof(
    proof.steps.map((s) => s.line),
    { premises: proof.premises.map(parseFormula), goal: parseFormula(proof.goal) },
  );
}

/** The predicates the quantifier visual lays out as a grid, over the numbers 1 to 4. */
export const PREDICATES: ReadonlyArray<{ name: string; python: string; holds: (x: number, y: number) => boolean }> = [
  { name: "x < y", python: "x < y", holds: (x, y) => x < y },
  { name: "x ≤ y", python: "x <= y", holds: (x, y) => x <= y },
  { name: "x divides y", python: "y % x == 0", holds: (x, y) => y % x === 0 },
  { name: "x + y = 5", python: "x + y == 5", holds: (x, y) => x + y === 5 },
];

export const DOMAIN = [1, 2, 3, 4] as const;

export type Quantified = "∀x ∃y" | "∃y ∀x" | "∃x ∀y" | "∀y ∃x" | "∀x ∀y" | "∃x ∃y";
export const FORMS: readonly Quantified[] = ["∀x ∃y", "∃y ∀x", "∃x ∀y", "∀y ∃x", "∀x ∀y", "∃x ∃y"];

/**
 * A quantified statement over the grid: its truth, and for each value of
 * the outer letter whether the inner part holds, as the grid's rows or
 * columns show it.
 */
export function quantify(form: Quantified, holds: (x: number, y: number) => boolean) {
  const [outer, inner] = form.split(" ");
  const all = (f: (v: number) => boolean) => DOMAIN.every(f);
  const some = (f: (v: number) => boolean) => DOMAIN.some(f);
  const outerLetter = outer[1] as "x" | "y";
  const innerQ = inner[0] === "∀" ? all : some;
  const at = (o: number, i: number) => (outerLetter === "x" ? holds(o, i) : holds(i, o));
  const each = DOMAIN.map((o) => ({ value: o, inner: innerQ((i) => at(o, i)) }));
  const truth = outer[0] === "∀" ? each.every((e) => e.inner) : each.some((e) => e.inner);
  return { outerLetter, each, truth };
}

/** The same statement in Python, over the same numbers, for the test that checks the grid. */
export function quantifiedPython(form: Quantified, python: string): string {
  const [outer, inner] = form.split(" ");
  const q = (s: string) => (s[0] === "∀" ? "all" : "any");
  return `${q(outer)}(${q(inner)}(${python} for ${inner[1]} in range(1, 5)) for ${outer[1]} in range(1, 5))`;
}
