import "server-only";
import { mistakes } from "@/content/algebra";
import {
  because,
  fill,
  lettersOf,
  pickCheck,
  power,
  pyOf,
  pyRows,
  rowCheck,
  rowsWhere,
  SHAPES,
  show,
  tableText,
  trueRows,
  valuesText,
} from "@/content/logic";
import { number, output, quick, short, truthTable, word } from "@/content/make";
import { parseFormula } from "@/engine/assess/logic/formula";
import { evaluate, type Valuation } from "@/engine/assess/logic/truth-table";
import { generated, type Generator } from "@/engine/learn/items";
import { tableOf } from "@/lib/viz/logic";

const PQ = ["P", "Q"];
const PQR = ["P", "Q", "R"];
const ALL_ROWS = ["TT", "TF", "FT", "FF"];

/** Pairs of statements, each with its negation, for questions that write English with letters. */
const STATEMENTS = [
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
type Statements = (typeof STATEMENTS)[number];

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** English sentences and how they are written: the right sentence, the usual mistakes, and why. */
const PATTERNS: {
  english: (s: Statements) => string;
  right: string;
  wrong: string[];
  meaning: string;
  why: string;
}[] = [
  {
    english: (s) => `${cap(s.p)} and ${s.notQ}`,
    right: "P & ~Q",
    wrong: ["~(P & Q)", "~P & Q", "P | ~Q"],
    meaning: "P and not Q",
    why: "it says P holds and Q does not, so the not covers Q alone",
  },
  {
    english: (s) => `It is not true that both ${s.p} and ${s.q}`,
    right: "~(P & Q)",
    wrong: ["~P & ~Q", "~P & Q", "P & ~Q"],
    meaning: "not (P and Q)",
    why: "the not covers the whole and, so it goes outside brackets; ¬P ∧ ¬Q would say both are false",
  },
  {
    english: (s) => `It is not true that either ${s.p} or ${s.q}`,
    right: "~(P | Q)",
    wrong: ["~P | ~Q", "~(P & Q)", "~P | Q"],
    meaning: "not (P or Q)",
    why: "the not covers the whole or, so neither holds; ¬P ∨ ¬Q would say only that at least one fails",
  },
  {
    english: (s) => `${cap(s.p)} or ${s.q}, or both`,
    right: "P | Q",
    wrong: ["P & Q", "P <-> Q", "~(P <-> Q)"],
    meaning: "P or Q",
    why: "or in logic already includes both",
  },
  {
    english: (s) => `${cap(s.p)} or ${s.q}, but not both`,
    right: "~(P <-> Q)",
    wrong: ["P | Q", "~(P & Q)", "P <-> Q"],
    meaning: "P != Q",
    why: "exactly one holds when P and Q have different values, which is the negation of P ↔ Q",
  },
  {
    english: (s) => `If ${s.p}, then ${s.notQ}`,
    right: "P -> ~Q",
    wrong: ["~Q -> P", "~(P -> Q)", "~P -> Q"],
    meaning: "(not P) or (not Q)",
    why: "the if part is P and the then part is ¬Q",
  },
  {
    english: (s) => `If ${s.p}, then ${s.q}`,
    right: "P -> Q",
    wrong: ["Q -> P", "P & Q", "P <-> Q"],
    meaning: "(not P) or Q",
    why: "the if part is P and the then part is Q; Q → P has them the other way round",
  },
  {
    english: (s) => `${cap(s.p)} exactly when ${s.q}`,
    right: "P <-> Q",
    wrong: ["P -> Q", "Q -> P", "P & Q"],
    meaning: "P == Q",
    why: "exactly when means each holds if the other does: both true or both false",
  },
  {
    english: (s) => `${cap(s.notP)}, and ${s.q}`,
    right: "~P & Q",
    wrong: ["~(P & Q)", "P & ~Q", "~P | Q"],
    meaning: "(not P) and Q",
    why: "it says P fails and Q holds, so the not covers P alone",
  },
  {
    english: (s) => `If ${s.notP}, then ${s.q}`,
    right: "~P -> Q",
    wrong: ["~(P -> Q)", "P -> ~Q", "Q -> ~P"],
    meaning: "P or Q",
    why: "the if part is ¬P and the then part is Q",
  },
];

/** Sentences with one connective, perhaps with nots, short enough to be an option. */
const SMALL = ["A & B", "A | B", "A -> B", "A <-> B", "~(A & B)", "~(A | B)", "~(A -> B)"];

/** Python expressions on booleans, how Python groups them, and their values. */
const PYTHON: { code: string; read: string; value: (a: boolean, b: boolean, c: boolean) => boolean }[] = [
  { code: "not a or b", read: "(not a) or b", value: (a, b) => !a || b },
  { code: "not (a or b)", read: "not (a or b)", value: (a, b) => !(a || b) },
  { code: "a and not b", read: "a and (not b)", value: (a, b) => a && !b },
  { code: "not a and not b", read: "(not a) and (not b)", value: (a, b) => !a && !b },
  { code: "a or b and c", read: "a or (b and c)", value: (a, b, c) => a || (b && c) },
  { code: "(a or b) and c", read: "(a or b) and c", value: (a, b, c) => (a || b) && c },
  { code: "not (a and b)", read: "not (a and b)", value: (a, b) => !(a && b) },
  { code: "a == b", read: "a == b", value: (a, b) => a === b },
  { code: "not a or not c", read: "(not a) or (not c)", value: (a, _, c) => !a || !c },
  { code: "a and b or c", read: "(a and b) or c", value: (a, b, c) => (a && b) || c },
];

const py = (b: boolean) => (b ? "True" : "False");
const grouped = (e: { code: string; read: string }) =>
  e.code === e.read ? `\`${e.code}\`` : `\`${e.code}\`, which is \`${e.read}\`,`;
const valuation = (rng: { next(): number }, names: string[]): Valuation =>
  Object.fromEntries(names.map((n) => [n, rng.next() < 0.5]));

const templates: Generator[] = [
  // The connectives.
  quick({
    id: "logic.connectives.translate",
    concept: "logic.connectives",
    slot: "st-meaning",
    seconds: 50,
    make(rng) {
      const s = rng.pick(STATEMENTS);
      const pattern = rng.pick(PATTERNS);
      const english = pattern.english(s);
      const item = word(`Let P be “${s.p}” and Q be “${s.q}”. Which sentence says “${english}”?`, show(pattern.right), {
        explanation: `“${english}” is ${show(pattern.right)}: ${pattern.why}.`,
        hints: ["What does the not cover, if there is one? Which connective joins the two parts?"],
        check: pickCheck(PQ, pattern.meaning, pattern.right, pattern.wrong),
      });
      return { ...item, wrong: pattern.wrong.map(show) };
    },
  }),
  quick({
    id: "logic.connectives.false-row",
    concept: "logic.connectives",
    slot: "st-meaning",
    seconds: 45,
    make(rng) {
      for (;;) {
        const s = fill(rng, rng.pick(["A | B", "A -> B", "~(A & B)"]), PQR, 0.5);
        const [x, y] = lettersOf(s);
        const falseRows = rowsWhere(`~(${s})`, [x, y]);
        if (falseRows.length !== 1) continue;
        const [row] = falseRows;
        const v: Valuation = { [x]: row[0] === "T", [y]: row[1] === "T" };
        const item = word(
          `${show(s)} is false. What are ${x} and ${y}? Give ${x}'s value, then ${y}'s, as T or F: for example, FT would mean ${x} is false and ${y} is true.`,
          row,
          {
            explanation: `${because(s, v)}. For any other values of ${x} and ${y} it is true, so ${row} is the only way it can be false.`,
            hints: [`When is the main connective false? Then what must ${x} and ${y} be?`],
            check: rowCheck([x, y], `not ${pyOf(s)}`),
          },
        );
        return { ...item, wrong: ALL_ROWS.filter((r) => r !== row) };
      }
    },
  }),
  quick({
    id: "logic.connectives.python",
    concept: "logic.connectives",
    slot: "st-brackets",
    seconds: 45,
    make(rng) {
      const [a, b, c] = [rng.next() < 0.5, rng.next() < 0.5, rng.next() < 0.5];
      const [first, second] = rng.shuffle(PYTHON).slice(0, 2);
      const values = [first.value(a, b, c), second.value(a, b, c)];
      const lines = (vs: boolean[]) => vs.map(py).join("\n");
      const item = output(
        `a = ${py(a)}\nb = ${py(b)}\nc = ${py(c)}\nprint(${first.code})\nprint(${second.code})`,
        lines(values),
        {
          explanation: `Python applies not first, then and, then or, in the same order as ¬, ∧ and ∨. With a ${py(a)}, b ${py(b)} and c ${py(c)}, ${grouped(first)} is ${py(values[0])}, and ${grouped(second)} is ${py(values[1])}.`,
          hints: ["Put brackets in to show what each not, and and or applies to, then work it out."],
        },
      );
      return {
        ...item,
        wrong: [lines([!values[0], values[1]]), lines([values[0], !values[1]]), lines([!values[0], !values[1]])],
      };
    },
  }),
  short({
    id: "logic.connectives.values",
    concept: "logic.connectives",
    slot: "st-meaning",
    seconds: 90,
    make(rng) {
      const v = valuation(rng, PQR);
      const sentences = rng
        .shuffle(SHAPES)
        .slice(0, 3)
        .map((shape) => fill(rng, shape, PQR, 0.2));
      const answer = sentences.map((s) => (evaluate(parseFormula(s), v) ? "T" : "F")).join("");
      return word(
        `${valuesText(v)}. Give the truth values of these three sentences, in order, as three letters T or F, such as TFF.\n\n1. ${show(sentences[0])}\n2. ${show(sentences[1])}\n3. ${show(sentences[2])}`,
        answer,
        {
          explanation: `${sentences.map((s, i) => `(${i + 1}) ${because(s, v)}.`).join(" ")} So the answer is ${answer}.`,
          hints: ["Work from the inside out: the parts in brackets first, then the connective that joins them."],
          check: `(lambda ${PQR.join(", ")}: "".join("T" if x else "F" for x in [${sentences.map(pyOf).join(", ")}]))(${PQR.map((n) => py(v[n])).join(", ")})`,
        },
      );
    },
  }),
  short({
    id: "logic.connectives.which-row",
    concept: "logic.connectives",
    slot: "st-meaning",
    seconds: 75,
    make(rng) {
      for (;;) {
        const s = fill(rng, rng.pick(["(A & B) -> C", "(A | B) | C", "A -> (B | C)", "~((A & B) & C)"]), PQR, 0.3);
        const falseRows = rowsWhere(`~(${s})`, PQR);
        if (falseRows.length !== 1) continue;
        const [row] = falseRows;
        const v: Valuation = { P: row[0] === "T", Q: row[1] === "T", R: row[2] === "T" };
        return word(
          `${show(s)} is false in exactly one row of its truth table. Which? Give the values of P, Q and R in that order, as T or F: for example, TFF would mean P is true and Q and R are false.`,
          row,
          {
            explanation: `It is false only where ${valuesText(v)}: there, ${because(s, v)}. Change any one letter and it becomes true.`,
            hints: [
              "What must be true of the two parts for the main connective to be false? Then what must each letter be?",
            ],
            check: rowCheck(PQR, `not ${pyOf(s)}`),
          },
        );
      }
    },
  }),

  // Truth tables.
  quick({
    id: "logic.truth-tables.rows",
    concept: "logic.truth-tables",
    slot: "st-rows",
    seconds: 30,
    make(rng) {
      const kind = rng.pick(["rows", "first", "exactly"] as const);
      if (kind === "rows") {
        const n = rng.int(2, 9);
        const item = number(`A sentence has ${n} different letters. How many rows does its truth table have?`, 2 ** n, {
          explanation: `Each of the ${n} letters is T or F, two choices apiece, so by the product rule there are ${power(2, n)} = ${2 ** n} rows.`,
          hints: ["How many choices does each letter have? Use the product rule."],
          check: `2 ** ${n}`,
        });
        return {
          ...item,
          wrong: mistakes(String(2 ** n), [String(2 * n), String(n * n), String(2 ** n - 1), String(2 ** (n + 1))]),
        };
      }
      if (kind === "first") {
        const n = rng.int(2, 9);
        const item = number(
          `In how many rows of a truth table on ${n} letters is the first letter true?`,
          2 ** (n - 1),
          {
            explanation: `There are ${power(2, n)} = ${2 ** n} rows, and the first letter is true in the top half of them: ${2 ** (n - 1)}.`,
            hints: ["How many rows are there in all? In what share of them is the first letter true?"],
            check: `sum(1 for row in __import__("itertools").product([True, False], repeat=${n}) if row[0])`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(2 ** (n - 1)), [String(2 ** n), String(n), String(n - 1), String(2 ** (n - 1) + 1)]),
        };
      }
      const n = rng.int(3, 6);
      const k = rng.int(1, n - 1);
      const comb = (a: number, b: number): number => (b === 0 ? 1 : (comb(a, b - 1) * (a - b + 1)) / b);
      const item = number(
        `In how many rows of a truth table on ${n} letters are exactly ${k} of the letters true?`,
        comb(n, k),
        {
          explanation: `A row with exactly ${k} letters true is picked out by choosing which ${k} of the ${n} letters they are, so there are ${n} choose ${k} = ${comb(n, k)} such rows.`,
          hints: ["Each such row is a choice of which letters are true. How many ways are there to choose them?"],
          check: `sum(1 for row in __import__("itertools").product([True, False], repeat=${n}) if sum(row) == ${k})`,
        },
      );
      return {
        ...item,
        wrong: mistakes(String(comb(n, k)), [String(n * k), String(2 ** k), String(comb(n, k) + 1), String(n)]),
      };
    },
  }),
  quick({
    id: "logic.truth-tables.count-true",
    concept: "logic.truth-tables",
    slot: "st-tables",
    seconds: 60,
    make(rng) {
      for (;;) {
        const s = fill(rng, rng.pick(SHAPES), PQ, 0.3);
        if (lettersOf(s).length !== 2) continue;
        const k = trueRows(s);
        const item = number(`In how many of the four rows of its truth table is ${show(s)} true?`, k, {
          explanation: `Its column, from the top row down, is ${tableText(s)}: true in ${k} of the four rows.`,
          hints: ["Work out a column for each part, then one for the whole sentence."],
          check: `sum(${pyRows(PQ, pyOf(s))})`,
        });
        return {
          ...item,
          wrong: mistakes(String(k), [k + 1, k - 1, 4 - k, k + 2].filter((x) => x >= 0 && x <= 4).map(String)),
        };
      }
    },
  }),
  quick({
    id: "logic.truth-tables.one-row",
    concept: "logic.truth-tables",
    slot: "st-tables",
    seconds: 60,
    make(rng) {
      for (;;) {
        const s = fill(rng, rng.pick(SHAPES), PQ, 0.35);
        if (lettersOf(s).length !== 2) continue;
        const k = trueRows(s);
        if (k !== 1 && k !== 3) continue;
        const asked = k === 1 ? "true" : "false";
        const [row] = k === 1 ? rowsWhere(s, PQ) : ALL_ROWS.filter((r) => !rowsWhere(s, PQ).includes(r));
        const item = word(
          `${show(s)} is ${asked} in exactly one row of its truth table. Which? Give P's value, then Q's, as T or F.`,
          row,
          {
            explanation: `Its column, from the top row down, is ${tableText(s)}. The rows are TT, TF, FT and FF, so the one ${asked === "true" ? "T" : "F"} is in row ${row}.`,
            hints: ["Work out a column for each part, then one for the whole sentence, and find the odd one out."],
            check: rowCheck(PQ, asked === "true" ? pyOf(s) : `not ${pyOf(s)}`),
          },
        );
        return { ...item, wrong: ALL_ROWS.filter((r) => r !== row) };
      }
    },
  }),
  short({
    id: "logic.truth-tables.fill",
    concept: "logic.truth-tables",
    slot: "st-tables",
    seconds: 120,
    make(rng) {
      const s = fill(rng, rng.pick(SHAPES), rng.next() < 0.5 ? PQ : PQR, 0.25);
      const table = tableOf(s);
      const steps = table.columns
        .slice(table.names.length)
        .map((c) => `${c.label} is ${c.values.map((b) => (b ? "T" : "F")).join("")}`);
      return truthTable(`Fill in the column of ${show(s)}.`, s, {
        explanation: `Work from the inside out, a column for each part: ${steps.join(", then ")}. The last is the whole sentence.`,
        hints: [
          "Write a column for each smallest part first, then the parts built from them.",
          "Keep the rows in the usual order, all true first, so each column lines up.",
        ],
      });
    },
  }),
  short({
    id: "logic.truth-tables.count-false",
    concept: "logic.truth-tables",
    slot: "st-tables",
    seconds: 90,
    make(rng) {
      const s = fill(rng, rng.pick(SHAPES), PQR, 0.25);
      const falses = 8 - trueRows(s);
      return number(`In how many of the 8 rows of its truth table is ${show(s)} false?`, falses, {
        explanation: `Its column, from the top row down, is ${tableText(s)}: false in ${falses} of the 8 rows.`,
        hints: [
          "Write a column for each part of the sentence, then one for the whole.",
          "It can be quicker to find the rows that make it false directly: what must each part be?",
        ],
        check: `sum(not x for x in ${pyRows(PQR, pyOf(s))})`,
      });
    },
  }),
];

/** Fresh questions for Statements and truth tables, made from a seed. */
export const generators = generated(templates);
