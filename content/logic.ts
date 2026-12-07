/**
 * Helpers for the logic lessons' questions: sentences printed as the
 * lessons print them, their truth tables, and Python checks that work the
 * same tables out with itertools, so a question's answer is checked by
 * something other than the code that marks it (tests/unit/bank.test.ts).
 * Sentences are written with ~ & | -> <-> and printed with ¬ ∧ ∨ → ↔.
 */
import { parseFormula, printFormula, type Formula } from "@/engine/assess/logic/formula";
import { column, entails, evaluate, letters, rows, type Valuation } from "@/engine/assess/logic/truth-table";
import type { Rng } from "@/engine/review/random";

/** A sentence as the lessons print it, with ¬ ∧ ∨ → ↔. */
export const show = (sentence: string) => printFormula(parseFormula(sentence));

/** A sentence as a Python expression over booleans named by its letters. */
export function py(f: Formula): string {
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

export const pyOf = (sentence: string) => py(parseFormula(sentence));

/** The letters of some sentences, in table order. */
export const lettersOf = (...sentences: string[]) => letters(...sentences.map(parseFormula));

/** A Python list of a Python expression's values over every row of a table on these letters, all true first. */
export const pyRows = (names: string[], body: string) =>
  `[(lambda ${names.join(", ")}: ${body})(*row) for row in __import__("itertools").product([True, False], repeat=${names.length})]`;

/** A sentence's column, over the given letters, as T and F from the top row down. */
export function tableText(sentence: string, names = lettersOf(sentence)): string {
  const f = parseFormula(sentence);
  return rows(names)
    .map((v) => (evaluate(f, v) ? "T" : "F"))
    .join("");
}

/** How many rows of its own table make a sentence true. */
export const trueRows = (sentence: string) => column(parseFormula(sentence)).filter(Boolean).length;

/** Whether two sentences agree in every row of a table over both their letters. */
export function sameTable(a: string, b: string, names = lettersOf(a, b)): boolean {
  return tableText(a, names) === tableText(b, names);
}

/** Whether premises entail a conclusion: no row makes every premise true and the conclusion false. */
export const valid = (premises: string[], conclusion: string) =>
  entails(premises.map(parseFormula), parseFormula(conclusion)).valid;

/** A row as T and F for the given letters, such as "TF" for P true and Q false. */
export const rowText = (v: Valuation, names: string[]) => names.map((n) => (v[n] ? "T" : "F")).join("");

/** Every row on which a sentence is true, as rowText gives them. */
export const rowsWhere = (sentence: string, names = lettersOf(sentence)) => {
  const f = parseFormula(sentence);
  return rows(names)
    .filter((v) => evaluate(f, v))
    .map((v) => rowText(v, names));
};

/** Python's string literal for a text. */
const str = (text: string) => JSON.stringify(text);

/**
 * A Python check for a choice between sentences: it gives `right` only when
 * `right` has the same table as `meaning`, a Python expression over the
 * letters saying what the question asks for, and no wrong option does.
 */
export function pickCheck(names: string[], meaning: string, right: string, wrong: string[]): string {
  const table = (s: string) => pyRows(names, pyOf(s));
  const target = pyRows(names, meaning);
  const ok = [`${table(right)} == ${target}`, ...wrong.map((w) => `${table(w)} != ${target}`)].join(" and ");
  return `(${str(show(right))} if ${ok} else "mismatch")`;
}

/**
 * A Python check for a choice between sentences: the options for which
 * `test` holds, where `test` is a Python condition on `f`, the option as a
 * function of the letters. It must be one option alone, which it gives.
 */
export function onlyOneCheck(names: string[], options: string[], test: string): string {
  const list = options.map((o) => `(${str(show(o))}, lambda ${names.join(", ")}: ${pyOf(o)})`).join(", ");
  return `(lambda hits: hits[0] if len(hits) == 1 else "several")([s for s, f in [${list}] if ${test}])`;
}

/** The Python for "f is true for these values", for onlyOneCheck. */
export const trueFor = (values: Valuation, names: string[]) =>
  `f(${names.map((n) => (values[n] ? "True" : "False")).join(", ")})`;

/** Every row of a table on these letters, as Python tuples, all true first. */
export const pyProduct = (n: number) => `__import__("itertools").product([True, False], repeat=${n})`;

/** A Python check for "the one row where … is true": that row as T and F, if there is exactly one. */
export function rowCheck(names: string[], body: string): string {
  return `(lambda hits: hits[0] if len(hits) == 1 else "several")(["".join("T" if v else "F" for v in row) for row in ${pyProduct(
    names.length,
  )} if (lambda ${names.join(", ")}: ${body})(*row)])`;
}

/** A Python check for a sentence's column as T and F, from the top row down. */
export const columnCheck = (names: string[], sentence: string) =>
  `"".join("T" if v else "F" for v in ${pyRows(names, pyOf(sentence))})`;

/** Fills a shape's A, B and C with letters, each perhaps negated: "(A | B) -> C" may become "(P | ~Q) -> R". */
export function fill(rng: Rng, shape: string, names: string[], negate = 0.3): string {
  const pool = rng.shuffle([...names]);
  return shape
    .replace(/[ABC]/g, (slot) => {
      const name = pool["ABC".indexOf(slot) % pool.length];
      return rng.next() < negate ? `~${name}` : name;
    })
    .replace(/~~/g, "");
}

/** Shapes of sentences with two connectives, over two or three letters. */
export const SHAPES = [
  "(A | B) -> C",
  "A & (B | C)",
  "(A -> B) & C",
  "~(A & B) | C",
  "(A <-> B) | C",
  "A -> (B & C)",
  "(A | B) & ~C",
  "(A -> B) -> C",
  "A | (B -> C)",
  "(A & B) <-> C",
  "~(A | B) -> C",
  "(A -> B) | (B -> C)",
] as const;

const tf = (b: boolean) => (b ? "true" : "false");
const part = (f: Formula) => printFormula(f, "unicode", false);
const bare = (f: Formula) => printFormula(f);

/** Why a sentence has its value for these values of its letters, by its main connective, in a few words. */
function reason(f: Formula, v: Valuation): string {
  const val = (g: Formula) => evaluate(g, v);
  switch (f.kind) {
    case "atom":
      return `${f.name} is ${tf(val(f))}`;
    case "bottom":
      return "⊥ is always false";
    case "not":
      return f.arg.kind === "atom"
        ? `${f.arg.name} is ${tf(val(f.arg))}`
        : `${bare(f.arg)} is ${tf(val(f.arg))}, as ${reason(f.arg, v)}`;
    case "and":
      return val(f)
        ? `${part(f.left)} and ${part(f.right)} are both true`
        : `${val(f.left) ? bare(f.right) : bare(f.left)} is false`;
    case "or":
      return val(f)
        ? `${val(f.left) ? bare(f.left) : bare(f.right)} is true`
        : `${part(f.left)} and ${part(f.right)} are both false`;
    case "implies":
      return val(f)
        ? val(f.left)
          ? `its then part, ${bare(f.right)}, is true`
          : `its if part, ${bare(f.left)}, is false`
        : `${part(f.left)} is true and ${part(f.right)} is false`;
    case "iff":
      return val(f)
        ? `${part(f.left)} and ${part(f.right)} are both ${tf(val(f.left))}`
        : `${part(f.left)} is ${tf(val(f.left))} and ${part(f.right)} is ${tf(val(f.right))}`;
  }
}

/** A sentence's value for these values, with why: "P → ¬Q is true: its if part, P, is false". */
export function because(sentence: string, v: Valuation): string {
  const f = parseFormula(sentence);
  return `${printFormula(f)} is ${tf(evaluate(f, v))}: ${reason(f, v)}`;
}

/** The value of each letter, in words: "P is true, Q is false and R is true". */
export function valuesText(v: Valuation): string {
  const parts = Object.keys(v).map((n) => `${n} is ${tf(v[n])}`);
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/** A small power as it is printed: 2⁵. */
export const power = (base: number, n: number) =>
  `${base}${String(n)
    .split("")
    .map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)])
    .join("")}`;

/** Pairs of statements, each with its negation, for questions that write English with letters. */
export const STATEMENTS = [
  {
    p: "the train is late",
    notP: "the train is not late",
    q: "Arnav takes the bus",
    notQ: "Arnav does not take the bus",
  },
  { p: "it rains", notP: "it does not rain", q: "the match is played", notQ: "the match is not played" },
  {
    p: "the number is even",
    notP: "the number is not even",
    q: "the number is a square",
    notQ: "the number is not a square",
  },
  {
    p: "the file exists",
    notP: "the file does not exist",
    q: "the program stops",
    notQ: "the program does not stop",
  },
  { p: "the light is on", notP: "the light is off", q: "the door is open", notQ: "the door is closed" },
  {
    p: "the battery is charged",
    notP: "the battery is not charged",
    q: "the phone turns on",
    notQ: "the phone does not turn on",
  },
  {
    p: "the tests pass",
    notP: "the tests do not pass",
    q: "the code is merged",
    notQ: "the code is not merged",
  },
  {
    p: "Riya plays chess",
    notP: "Riya does not play chess",
    q: "Kabir plays chess",
    notQ: "Kabir does not play chess",
  },
];
export type Statements = (typeof STATEMENTS)[number];

/** A sentence with a capital letter at its start. */
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Letters for a shape's A, B and C, chosen once so that several shapes share them. */
export function letterMap(rng: Rng, names: string[]): Record<string, string> {
  const pool = rng.shuffle([...names]);
  return { A: pool[0], B: pool[1 % pool.length], C: pool[2 % pool.length] };
}

/** A shape with its A, B and C replaced by the given letters. */
export const put = (shape: string, map: Record<string, string>) => shape.replace(/[ABC]/g, (k) => map[k]);

/** A literal's negation, without a double not: P becomes ~P, and ~P becomes P. */
export const negate = (literal: string) => (literal.startsWith("~") ? literal.slice(1) : `~${literal}`);

/** Whole-number divisibility, for questions on conditionals about numbers. */
export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** The Python for "every premise is true", as a function of the letters' values. */
const premisesPy = (premises: string[]) => premises.map(pyOf).join(" and ") || "True";

/**
 * A Python check for "which of these follows from the premises": the
 * options true in every row where all the premises are, which must be one
 * option alone.
 */
export function followsCheck(names: string[], premises: string[], options: string[]): string {
  const list = options.map((o) => `(${str(show(o))}, lambda ${names.join(", ")}: ${pyOf(o)})`).join(", ");
  const given = `(lambda ${names.join(", ")}: ${premisesPy(premises)})`;
  return `(lambda hits: hits[0] if len(hits) == 1 else "several")([s for s, f in [${list}] if all(f(*row) for row in ${pyProduct(
    names.length,
  )} if ${given}(*row))])`;
}

/** A Python check that gives `answer` when the premises entail the conclusion, worked out row by row. */
export function validCheck(premises: string[], conclusion: string, answer: string): string {
  const names = lettersOf(...premises, conclusion);
  return `(${str(answer)} if all((not (${premisesPy(premises)})) or ${pyOf(conclusion)} for (${names.join(", ")},) in ${pyProduct(
    names.length,
  )}) else "invalid")`;
}

/** Ways a learner may type a literal such as ¬P: with ¬, with ~, or in words. */
export const literalForms = (literal: string) =>
  literal.startsWith("~")
    ? [show(literal), literal, `not ${literal.slice(1)}`, `¬ ${literal.slice(1)}`, `~ ${literal.slice(1)}`]
    : [literal];

/** Ways a learner may type a sentence: with the symbols or with ~ & | ->, with spaces or without. */
export function formulaForms(sentence: string): string[] {
  const f = parseFormula(sentence);
  const unicode = printFormula(f);
  const ascii = printFormula(f, "ascii");
  return [...new Set([unicode, unicode.replace(/\s+/g, ""), ascii, ascii.replace(/\s+/g, "")])];
}
