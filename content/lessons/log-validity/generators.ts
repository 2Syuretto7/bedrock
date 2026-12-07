import "server-only";
import { mistakes } from "@/content/algebra";
import {
  cap,
  fill,
  followsCheck,
  letterMap,
  lettersOf,
  literalForms,
  negate,
  put,
  pyOf,
  pyProduct,
  rowCheck,
  rowText,
  show,
  STATEMENTS,
  type Statements,
  valid,
  validCheck,
} from "@/content/logic";
import { number, quick, short, validity, word } from "@/content/make";
import { parseFormula } from "@/engine/assess/logic/formula";
import { evaluate, rows } from "@/engine/assess/logic/truth-table";
import { generated, type Generator } from "@/engine/learn/items";

const PQ = ["P", "Q"];
const PQR = ["P", "Q", "R"];
const SMALL = ["A & B", "A | B", "A -> B", "A <-> B", "~(A & B)", "~A | B", "A -> ~B", "~(A -> B)"];
const ROWS = ["TT", "TF", "FT", "FF"];

/** An argument's counterexamples: the rows with every premise true and the conclusion false. */
function counterexamples(premises: string[], conclusion: string, names: string[]) {
  const ps = premises.map(parseFormula);
  const c = parseFormula(conclusion);
  return rows(names).filter((v) => ps.every((p) => evaluate(p, v)) && !evaluate(c, v));
}

/** Whether some row makes every premise true, so the argument does not win by having impossible premises. */
const satisfiable = (premises: string[], names: string[]) =>
  rows(names).some((v) => premises.every((p) => evaluate(parseFormula(p), v)));

const argumentText = (premises: string[], conclusion: string) =>
  `${premises.map(show).join(", ")} ∴ ${show(conclusion)}`;

/** The forms with English versions, from a pair of statements. */
const ENGLISH: {
  name: string;
  premises: string[];
  conclusion: string;
  say: (s: Statements) => string;
  valid: boolean;
  why: string;
}[] = [
  {
    name: "modus ponens",
    premises: ["P -> Q", "P"],
    conclusion: "Q",
    say: (s) => `If ${s.p}, then ${s.q}. ${cap(s.p)}. So ${s.q}.`,
    valid: true,
    why: "it asserts the if part and concludes the then part",
  },
  {
    name: "modus tollens",
    premises: ["P -> Q", "~Q"],
    conclusion: "~P",
    say: (s) => `If ${s.p}, then ${s.q}. ${cap(s.notQ)}. So ${s.notP}.`,
    valid: true,
    why: "it denies the then part and concludes that the if part fails",
  },
  {
    name: "affirming the consequent",
    premises: ["P -> Q", "Q"],
    conclusion: "P",
    say: (s) => `If ${s.p}, then ${s.q}. ${cap(s.q)}. So ${s.p}.`,
    valid: false,
    why: "it asserts the then part and concludes the if part, a fallacy",
  },
  {
    name: "denying the antecedent",
    premises: ["P -> Q", "~P"],
    conclusion: "~Q",
    say: (s) => `If ${s.p}, then ${s.q}. ${cap(s.notP)}. So ${s.notQ}.`,
    valid: false,
    why: "it denies the if part and concludes that the then part fails, a fallacy",
  },
  {
    name: "disjunctive syllogism",
    premises: ["P | Q", "~P"],
    conclusion: "Q",
    say: (s) => `Either ${s.p} or ${s.q}. ${cap(s.notP)}. So ${s.q}.`,
    valid: true,
    why: "it rules out one side of an or and concludes the other",
  },
];

const FORM_NAMES = [
  "modus ponens",
  "modus tollens",
  "affirming the consequent",
  "denying the antecedent",
  "disjunctive syllogism",
  "hypothetical syllogism",
];

/** Arguments on three letters, as shapes: some valid, some broken versions of them. */
const THREE: { premises: string[]; conclusion: string }[] = [
  { premises: ["A -> B", "B -> C"], conclusion: "A -> C" },
  { premises: ["A | B", "A -> C", "B -> C"], conclusion: "C" },
  { premises: ["A -> B", "B -> C", "~C"], conclusion: "~A" },
  { premises: ["A -> (B & C)", "A"], conclusion: "C" },
  { premises: ["(A | B) -> C", "A"], conclusion: "C" },
  { premises: ["A -> (B | C)", "A", "~B"], conclusion: "C" },
  { premises: ["A -> B", "B -> C"], conclusion: "C -> A" },
  { premises: ["A | B", "A -> C"], conclusion: "C" },
  { premises: ["A -> B", "C -> B"], conclusion: "A -> C" },
  { premises: ["(A & B) -> C", "A"], conclusion: "C" },
  { premises: ["A -> C", "B -> C", "C"], conclusion: "A | B" },
  { premises: ["A -> (B | C)", "A"], conclusion: "B" },
];

const templates: Generator[] = [
  // Validity.
  quick({
    id: "logic.validity.counterexamples",
    concept: "logic.validity",
    slot: "va-valid",
    seconds: 60,
    make(rng) {
      for (;;) {
        const premises = [
          fill(rng, rng.pick(SMALL), PQ, 0.2),
          fill(rng, rng.pick(["A", "~A", "A | B", "A -> B"]), PQ, 0.3),
        ];
        const conclusion = fill(rng, rng.pick(["A", "~A", "A & B", "A | B", "A -> B"]), PQ, 0.3);
        if (!satisfiable(premises, PQ) || premises.includes(conclusion)) continue;
        const found = counterexamples(premises, conclusion, PQ);
        const k = found.length;
        const item = number(
          `How many counterexamples does the argument ${argumentText(premises, conclusion)} have among the four rows on P and Q?`,
          k,
          {
            explanation:
              k === 0
                ? "None: in every row where both premises are true, so is the conclusion, so the argument is valid."
                : `${k}: ${found.map((v) => `the row ${rowText(v, PQ)}`).join(" and ")} ${k === 1 ? "makes" : "make"} both premises true and the conclusion false, so the argument is invalid.`,
            hints: ["Find the rows where both premises are true, then check the conclusion in each."],
            check: `sum(1 for (P, Q) in ${pyProduct(2)} if (${premises.map(pyOf).join(" and ")}) and not ${pyOf(conclusion)})`,
          },
        );
        return {
          ...item,
          wrong: mistakes(String(k), [k + 1, k - 1, k + 2, k - 2, k + 3].filter((x) => x >= 0 && x <= 4).map(String)),
        };
      }
    },
  }),
  quick({
    id: "logic.validity.counterexample-row",
    concept: "logic.validity",
    slot: "va-valid",
    seconds: 60,
    make(rng) {
      for (;;) {
        const premises = [
          fill(rng, rng.pick(SMALL), PQ, 0.2),
          fill(rng, rng.pick(["A", "~A", "A | B", "~(A & B)"]), PQ, 0.3),
        ];
        const conclusion = fill(rng, rng.pick(["A", "~A", "A & B", "A | B", "A -> B", "~A & B"]), PQ, 0.3);
        const found = counterexamples(premises, conclusion, PQ);
        if (found.length !== 1) continue;
        const row = rowText(found[0], PQ);
        const item = word(
          `The argument ${argumentText(premises, conclusion)} is invalid. Which row is its counterexample? Give P's value, then Q's, as T or F.`,
          row,
          {
            explanation: `In the row ${row}, ${premises.map(show).join(" and ")} are both true and ${show(conclusion)} is false. In every other row, a premise is false or the conclusion is true.`,
            hints: ["A counterexample makes every premise true and the conclusion false."],
            check: rowCheck(PQ, `(${premises.map(pyOf).join(" and ")}) and not ${pyOf(conclusion)}`),
          },
        );
        return { ...item, wrong: ROWS.filter((r) => r !== row) };
      }
    },
  }),
  short({
    id: "logic.validity.check",
    concept: "logic.validity",
    slot: "va-valid",
    seconds: 120,
    make(rng) {
      const wantValid = rng.next() < 0.5;
      for (;;) {
        const names = rng.next() < 0.5 ? PQ : PQR;
        const premises = [fill(rng, rng.pick(SMALL), names, 0.2), fill(rng, rng.pick(SMALL), names, 0.2)];
        const conclusion = fill(rng, rng.pick(["A", "~A", "A | B", "A -> B", "A & B", "~B"]), names, 0.2);
        const all = lettersOf(...premises, conclusion);
        if (!satisfiable(premises, all) || premises.includes(conclusion)) continue;
        if (valid(premises, conclusion) !== wantValid) continue;
        const found = counterexamples(premises, conclusion, all);
        return validity("Is this argument valid? If it is not, give a row that shows it.", premises, conclusion, {
          explanation: wantValid
            ? `Valid: in every row where ${premises.map(show).join(" and ")} are both true, ${show(conclusion)} is true too.`
            : `Invalid: the row where ${all.map((n) => `${n} is ${found[0][n] ? "true" : "false"}`).join(", ")} makes both premises true and ${show(conclusion)} false.`,
          hints: [
            "Find the rows where every premise is true.",
            "Is the conclusion true in all of them? One that is false is a counterexample.",
          ],
        });
      }
    },
  }),
  short({
    id: "logic.validity.three-letters",
    concept: "logic.validity",
    slot: "va-forms",
    seconds: 150,
    make(rng) {
      const shape = rng.pick(THREE);
      const map = letterMap(rng, PQR);
      const premises = shape.premises.map((p) => put(p, map));
      const conclusion = put(shape.conclusion, map);
      const found = counterexamples(premises, conclusion, PQR);
      return validity("Is this argument valid? If it is not, give a row that shows it.", premises, conclusion, {
        explanation:
          found.length === 0
            ? `Valid: no row makes ${premises.map(show).join(", ")} all true and ${show(conclusion)} false.`
            : `Invalid: with ${PQR.map((n) => `${n} ${found[0][n] ? "true" : "false"}`).join(", ")}, every premise is true and ${show(conclusion)} is false.`,
        hints: [
          "Look for a known form: a chain of ifs, proof by cases, modus ponens or modus tollens.",
          "To show it invalid, start from the conclusion being false and try to make every premise true.",
        ],
      });
    },
  }),

  // Argument forms.
  quick({
    id: "logic.argument-forms.name",
    concept: "logic.argument-forms",
    slot: "va-forms",
    seconds: 45,
    make(rng) {
      const s = rng.pick(STATEMENTS);
      const form = rng.pick(ENGLISH);
      const others = rng.shuffle(FORM_NAMES.filter((n) => n !== form.name)).slice(0, 3);
      const item = word(`“${form.say(s)}” Which form is this argument?`, form.name, {
        explanation: `With P for “${s.p}” and Q for “${s.q}”, it is ${argumentText(form.premises, form.conclusion)}: ${form.name}, as ${form.why}.`,
        hints: ["Write it with letters. Which part of the if does the second premise assert or deny?"],
        check: `(${JSON.stringify(form.name)} if all((not (${form.premises.map(pyOf).join(" and ")})) or ${pyOf(form.conclusion)} for (P, Q) in ${pyProduct(2)}) == ${form.valid ? "True" : "False"} else "mismatch")`,
      });
      return { ...item, wrong: others };
    },
  }),
  quick({
    id: "logic.argument-forms.conclude",
    concept: "logic.argument-forms",
    slot: "va-forms",
    seconds: 45,
    make(rng) {
      const map = letterMap(rng, PQR);
      const l = rng.next() < 0.3 ? `~${map.A}` : map.A;
      const r = rng.next() < 0.3 ? `~${map.B}` : map.B;
      const kind = rng.pick(["ponens", "tollens", "disjunctive", "chain"] as const);
      const c = map.C;
      const forms = {
        ponens: {
          premises: [`${l} -> ${r}`, l],
          right: r,
          wrong: [negate(r), negate(l), `${negate(l)} | ${negate(r)}`],
        },
        tollens: { premises: [`${l} -> ${r}`, negate(r)], right: negate(l), wrong: [l, r, `${l} & ${negate(r)}`] },
        disjunctive: { premises: [`${l} | ${r}`, negate(l)], right: r, wrong: [l, negate(r), `${l} & ${r}`] },
        chain: {
          premises: [`${l} -> ${r}`, `${r} -> ${c}`],
          right: `${l} -> ${c}`,
          wrong: [`${c} -> ${l}`, r, `${l} -> ~${c}`],
        },
      };
      const f = forms[kind];
      const names = lettersOf(...f.premises, f.right, ...f.wrong);
      const name = {
        ponens: "modus ponens",
        tollens: "modus tollens",
        disjunctive: "disjunctive syllogism",
        chain: "a chain of ifs",
      }[kind];
      const item = word(`From ${f.premises.map(show).join(" and ")}, which of these follows?`, show(f.right), {
        explanation: `${show(f.right)} follows by ${name}. None of the others is true in every row where both premises are.`,
        hints: ["Which valid form do the two premises fit? What does it conclude?"],
        check: followsCheck(names, f.premises, [f.right, ...f.wrong]),
      });
      return { ...item, wrong: f.wrong.map(show) };
    },
  }),
  short({
    id: "logic.argument-forms.check-english",
    concept: "logic.argument-forms",
    slot: "va-forms",
    seconds: 90,
    make(rng) {
      const s = rng.pick(STATEMENTS);
      const form = rng.pick(ENGLISH);
      return validity(
        `Let P be “${s.p}” and Q be “${s.q}”. Is this argument valid? “${form.say(s)}” It is written with letters below. If it is not valid, give a row that shows it.`,
        form.premises,
        form.conclusion,
        {
          explanation: form.valid
            ? `Valid: it is ${form.name}, as ${form.why}.`
            : `Invalid: it is ${form.name}, as ${form.why}. P false and Q true makes the premises true and the conclusion false.`,
          hints: ["Name the form first. Is it one of the valid ones or one of the two fallacies?"],
        },
      );
    },
  }),
  short({
    id: "logic.argument-forms.missing",
    concept: "logic.argument-forms",
    slot: "va-forms",
    seconds: 60,
    make(rng) {
      const map = letterMap(rng, PQR);
      const l = rng.next() < 0.4 ? `~${map.A}` : map.A;
      const r = rng.next() < 0.4 ? `~${map.B}` : map.B;
      const kind = rng.pick(["modus ponens", "modus tollens", "disjunctive syllogism"] as const);
      const shape =
        kind === "modus ponens"
          ? { given: `${l} -> ${r}`, missing: l, conclusion: r }
          : kind === "modus tollens"
            ? { given: `${l} -> ${r}`, missing: negate(r), conclusion: negate(l) }
            : { given: `${l} | ${r}`, missing: negate(l), conclusion: r };
      const forms = literalForms(shape.missing);
      return word(
        `This argument is ${kind} with one premise missing: ${show(shape.given)}, …, ∴ ${show(shape.conclusion)}. Type the missing premise, with ¬ or ~ for not, such as ¬S.`,
        forms[0],
        {
          ...(forms.length > 1 ? { accept: forms.slice(1) } : {}),
          explanation: `${kind === "modus ponens" ? "Modus ponens needs the if part" : kind === "modus tollens" ? "Modus tollens needs the then part denied" : "Disjunctive syllogism needs one side of the or ruled out"}: ${show(shape.missing)}. With it, ${show(shape.given)} and ${show(shape.missing)} give ${show(shape.conclusion)}.`,
          hints: [`What are the two premises of ${kind}? Which of them is given here?`],
          check: validCheck([shape.given, shape.missing], shape.conclusion, show(shape.missing)),
        },
      );
    },
  }),
];

/** Fresh questions for Valid arguments, made from a seed. */
export const generators = generated(templates);
