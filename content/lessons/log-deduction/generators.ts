import "server-only";
import {
  fill,
  followsCheck,
  formulaForms,
  lettersOf,
  onlyOneCheck,
  pyOf,
  pyProduct,
  sameTable,
  show,
  valid,
  validCheck,
} from "@/content/logic";
import { fitch, quick, short, slow, word } from "@/content/make";
import { generated, type Generator } from "@/engine/learn/items";
import type { Rng } from "@/engine/review/random";

const PQR = ["P", "Q", "R"];

/** Four letters for a shape's A, B, C and D, chosen once. */
function letters4(rng: Rng): Record<string, string> {
  const [A, B, C, D] = rng.shuffle(["P", "Q", "R", "S"]);
  return { A, B, C, D };
}

/** A shape or a proof with its A, B, C and D replaced. */
const put4 = (text: string, map: Record<string, string>) => text.replace(/\b[ABCD]\b/g, (k) => map[k]);

/** Each rule's other names, as a learner might type them. */
const RULE_WORDS: Record<string, string[]> = {
  "∧I": ["&I", "and introduction", "conjunction introduction"],
  "∧E": ["&E", "and elimination", "conjunction elimination"],
  "∨I": ["|I", "vI", "or introduction", "disjunction introduction"],
  "→E": ["->E", "MP", "modus ponens", "conditional elimination"],
  "↔E": ["<->E", "biconditional elimination"],
  MT: ["modus tollens"],
  DS: ["disjunctive syllogism"],
  DNE: ["double negation elimination"],
  "→I": ["->I", "conditional introduction", "CP"],
  "¬I": ["~I", "negation introduction"],
  IP: ["indirect proof", "proof by contradiction"],
  "∨E": ["|E", "vE", "or elimination", "proof by cases"],
  "↔I": ["<->I", "biconditional introduction"],
};

/** One step of a proof: the rule, the cited sentences, and what it gives, as shapes. */
const STEPS: { rule: string; cited: string[]; gives: string }[] = [
  { rule: "∧E", cited: ["A & B"], gives: "A" },
  { rule: "∧I", cited: ["A", "B"], gives: "A & B" },
  { rule: "∨I", cited: ["A"], gives: "A | B" },
  { rule: "→E", cited: ["A -> B", "A"], gives: "B" },
  { rule: "↔E", cited: ["A <-> B", "B"], gives: "A" },
  { rule: "MT", cited: ["A -> B", "~B"], gives: "~A" },
  { rule: "DS", cited: ["A | B", "~A"], gives: "B" },
  { rule: "DNE", cited: ["~~A"], gives: "A" },
];

/** Steps whose result is a choice among sentences, only one of which follows from the cited lines. */
const GIVES: { rule: string; cited: string[]; right: string; wrong: string[] }[] = [
  { rule: "→E", cited: ["A -> (B | C)", "A"], right: "B | C", wrong: ["B", "C", "~A"] },
  { rule: "∧E", cited: ["(A | B) & C"], right: "A | B", wrong: ["A", "B", "~C"] },
  { rule: "↔E", cited: ["A <-> ~B", "A"], right: "~B", wrong: ["B", "~A", "A & B"] },
  { rule: "MT", cited: ["A -> B", "~B"], right: "~A", wrong: ["A", "B", "A & ~B"] },
  { rule: "DS", cited: ["A | B", "~B"], right: "A", wrong: ["B", "~A", "A & B"] },
  { rule: "∨I", cited: ["A"], right: "A | C", wrong: ["C", "A & C", "~A"] },
];

/** Proofs without subproofs, as shapes: premises, goal and a model proof. */
const BASIC_PROOFS: { premises: string[]; goal: string; proof: string; hints: string[] }[] = [
  {
    premises: ["A -> B", "B -> C", "A"],
    goal: "C",
    proof: `A -> B ; PR
B -> C ; PR
A ; PR
B ; ->E 1, 3
C ; ->E 2, 4`,
    hints: ["Use →E twice, one conditional at a time."],
  },
  {
    premises: ["A & B", "A -> C"],
    goal: "B & C",
    proof: `A & B ; PR
A -> C ; PR
A ; &E 1
C ; ->E 2, 3
B ; &E 1
B & C ; &I 5, 4`,
    hints: ["Take the conjunction apart with ∧E.", "Build the goal with ∧I once you have both sides."],
  },
  {
    premises: ["A", "A -> (B & C)"],
    goal: "C | D",
    proof: `A ; PR
A -> (B & C) ; PR
B & C ; ->E 2, 1
C ; &E 3
C | D ; |I 4`,
    hints: ["The goal is an or. Which side can you prove?", "∨I adds the other side."],
  },
  {
    premises: ["A | B", "~A", "B -> C"],
    goal: "C",
    proof: `A | B ; PR
~A ; PR
B -> C ; PR
B ; DS 1, 2
C ; ->E 3, 4`,
    hints: ["What does ¬A leave of A ∨ B?"],
  },
];

/** Proofs that need a subproof, as shapes. */
const SUBPROOFS: { premises: string[]; goal: string; proof: string; hints: string[] }[] = [
  {
    premises: ["A -> B", "B -> C", "C -> D"],
    goal: "A -> D",
    proof: `A -> B ; PR
B -> C ; PR
C -> D ; PR
| A ; AS
| B ; ->E 1, 4
| C ; ->E 2, 5
| D ; ->E 3, 6
A -> D ; ->I 4-7`,
    hints: ["The goal is an if. Assume its if part.", "Inside, follow the chain of ifs to its end."],
  },
  {
    premises: ["A -> (B & C)"],
    goal: "A -> C",
    proof: `A -> (B & C) ; PR
| A ; AS
| B & C ; ->E 1, 2
| C ; &E 3
A -> C ; ->I 2-4`,
    hints: ["Assume the if part of the goal.", "What does the premise give once you have it?"],
  },
  {
    premises: ["(A | B) -> C"],
    goal: "B -> C",
    proof: `(A | B) -> C ; PR
| B ; AS
| A | B ; |I 2
| C ; ->E 1, 3
B -> C ; ->I 2-4`,
    hints: ["Assume B. The premise needs A ∨ B: which rule builds it from B?"],
  },
  {
    premises: ["A | B", "A -> C", "B -> D"],
    goal: "C | D",
    proof: `A | B ; PR
A -> C ; PR
B -> D ; PR
| A ; AS
| C ; ->E 2, 4
| C | D ; |I 5
| B ; AS
| D ; ->E 3, 7
| C | D ; |I 8
C | D ; |E 1, 4-6, 7-9`,
    hints: [
      "A premise is an or: prove the goal in each case.",
      "In each case, ∨I builds the goal from the side you reach.",
    ],
  },
  {
    premises: ["A -> B"],
    goal: "(A & C) -> B",
    proof: `A -> B ; PR
| A & C ; AS
| A ; &E 2
| B ; ->E 1, 3
(A & C) -> B ; ->I 2-4`,
    hints: ["Assume the if part of the goal, and take it apart."],
  },
];

const tex = (s: string) =>
  show(s)
    .replace(/¬/g, "\\lnot ")
    .replace(/∧/g, "\\land")
    .replace(/∨/g, "\\lor")
    .replace(/↔/g, "\\leftrightarrow")
    .replace(/→/g, "\\to");

/** A sentence as a Python function of P, Q and R. */
const fn = (sentence: string) => `(lambda P, Q, R: ${pyOf(sentence)})`;

/**
 * A Python check for "which rule closes these subproofs": the one rule whose
 * pattern the subproofs fit, worked out from their truth tables, with the
 * printed sentences telling ¬I (the result is the assumption with a not) from
 * IP (the assumption is the result with a not), which a table cannot.
 */
function closeCheck(subs: [string, string | null][], line: string | null, gives: string): string {
  const s = `[${subs.map(([a, e]) => `(${fn(a)}, ${e === null ? "None" : fn(e)}, ${JSON.stringify(show(a))})`).join(", ")}]`;
  const rules = [
    `("→I", len(s) == 1 and s[0][1] is not None and same(G, lambda *v: (not s[0][0](*v)) or s[0][1](*v)))`,
    `("¬I", len(s) == 1 and s[0][1] is None and same(G, lambda *v: not s[0][0](*v)) and gt == "¬" + w(s[0][2]))`,
    `("IP", len(s) == 1 and s[0][1] is None and same(s[0][0], lambda *v: not G(*v)) and s[0][2] == "¬" + w(gt))`,
    `("∨E", len(s) == 2 and L is not None and None not in (s[0][1], s[1][1]) and same(L, lambda *v: s[0][0](*v) or s[1][0](*v)) and same(s[0][1], G) and same(s[1][1], G))`,
    `("↔I", len(s) == 2 and L is None and None not in (s[0][1], s[1][1]) and same(s[0][0], s[1][1]) and same(s[0][1], s[1][0]) and same(G, lambda *v: s[0][0](*v) == s[0][1](*v)))`,
  ];
  const same = `lambda f, g: all(f(*r) == g(*r) for r in ${pyProduct(3)})`;
  const w = `lambda t: "(" + t + ")" if any(c == " " and t[:i].count("(") == t[:i].count(")") for i, c in enumerate(t)) else t`;
  return `(lambda s, L, G, gt, same, w: (lambda hits: hits[0] if len(hits) == 1 else "several")([k for k, ok in [${rules.join(", ")}] if ok]))(${s}, ${line === null ? "None" : fn(line)}, ${fn(gives)}, ${JSON.stringify(show(gives))}, ${same}, ${w})`;
}

const templates: Generator[] = [
  // Rules without subproofs.
  quick({
    id: "logic.fitch-basics.rule",
    concept: "logic.fitch-basics",
    slot: "dd-rules",
    seconds: 35,
    make(rng) {
      const step = rng.pick(STEPS);
      const map = { ...letters4(rng) };
      const cited = step.cited.map((c) => put4(c, map));
      const gives = put4(step.gives, map);
      const at = rng.int(4, 8);
      const lines = cited.map((_, i) => at - cited.length - 1 + i);
      const others = rng.shuffle(STEPS.map((s) => s.rule).filter((r) => r !== step.rule)).slice(0, 3);
      const item = word(
        `Line ${at} of a proof is ${show(gives)}, citing ${cited.length === 1 ? `line ${lines[0]}, ${show(cited[0])}` : `lines ${lines[0]}, ${show(cited[0])}, and ${lines[1]}, ${show(cited[1])}`}. Which rule allows it?`,
        step.rule,
        {
          accept: RULE_WORDS[step.rule],
          explanation: `${step.rule} gives ${show(gives)} from ${cited.map(show).join(" and ")}.`,
          hints: ["Which connective is taken apart or built? Is the step a basic rule or a shortcut?"],
          check: validCheck(cited, gives, step.rule),
        },
      );
      return { ...item, wrong: others };
    },
  }),
  quick({
    id: "logic.fitch-basics.gives",
    concept: "logic.fitch-basics",
    slot: "dd-rules",
    seconds: 40,
    make(rng) {
      const step = rng.pick(GIVES);
      const map = letters4(rng);
      const cited = step.cited.map((c) => put4(c, map));
      const right = put4(step.right, map);
      const wrong = step.wrong.map((w) => put4(w, map));
      const names = lettersOf(...cited, right, ...wrong);
      const item = word(
        `${cited.length === 1 ? `Line 1 is ${show(cited[0])}` : `Line 1 is ${show(cited[0])} and line 2 is ${show(cited[1])}`}. Which sentence can ${step.rule} give from ${cited.length === 1 ? "line 1" : "lines 1 and 2"}?`,
        show(right),
        {
          explanation: `${step.rule} gives ${show(right)}. None of the others follows from ${cited.map(show).join(" and ")}.`,
          hints: [`What does ${step.rule} need, and what does it give?`],
          check: followsCheck(names, cited, [right, ...wrong]),
        },
      );
      return { ...item, wrong: wrong.map(show) };
    },
  }),
  short({
    id: "logic.fitch-basics.next-line",
    concept: "logic.fitch-basics",
    slot: "dd-rules",
    seconds: 60,
    make(rng) {
      const step = rng.pick(GIVES);
      const map = letters4(rng);
      const cited = step.cited.map((c) => put4(c, map));
      const right = put4(step.right, map);
      const forms = formulaForms(right);
      return word(
        `${cited.length === 1 ? `Line 1 is ${show(cited[0])}` : `Line 1 is ${show(cited[0])} and line 2 is ${show(cited[1])}`}. ${step.rule === "∨I" ? `∨I can add ${map.C} to it. What sentence does that give, with the line's sentence first?` : `What sentence does ${step.rule} give from ${cited.length === 1 ? "it, taking its left side" : "them"}?`} Type it with the symbols, or with ~ & | ->.`,
        forms[0],
        {
          ...(forms.length > 1 ? { accept: forms.slice(1) } : {}),
          explanation: `${step.rule} gives ${show(right)} from ${cited.map(show).join(" and ")}.`,
          hints: [`What does ${step.rule} need, and what does it give?`],
          check: validCheck(cited, right, forms[0]),
        },
      );
    },
  }),
  slow({
    id: "logic.fitch-basics.prove",
    concept: "logic.fitch-basics",
    slot: "dd-rules",
    make(rng) {
      const shape = rng.pick(BASIC_PROOFS);
      const map = letters4(rng);
      const premises = shape.premises.map((p) => put4(p, map));
      const goal = put4(shape.goal, map);
      return fitch(`Prove $${tex(goal)}$ from the premises.`, { premises, goal }, put4(shape.proof, map), shape.hints);
    },
  }),

  // Subproofs.
  quick({
    id: "logic.fitch-subproofs.close",
    concept: "logic.fitch-subproofs",
    slot: "dd-subproofs",
    seconds: 40,
    make(rng) {
      const pickPart = (shapes: string[]) => fill(rng, rng.pick(shapes), PQR, 0.2);
      const x = pickPart(["A", "A & B", "A | B", "~A"]);
      let y = pickPart(["B", "C", "B | C", "~C"]);
      while (sameTable(x, y, PQR)) y = pickPart(["B", "C", "B | C", "~C"]);
      const z = pickPart(["C", "A -> C", "~B"]);
      const kind = rng.pick(["→I", "¬I", "IP", "∨E", "↔I"] as const);
      const prompt = {
        "→I": `A subproof assumes ${show(x)} and ends with ${show(y)}. Which rule closes it to give ${show(`(${x}) -> (${y})`)}?`,
        "¬I": `A subproof assumes ${show(x)} and ends with ⊥. Which rule closes it to give ${show(`~(${x})`)}?`,
        IP: `A subproof assumes ${show(`~(${x})`)} and ends with ⊥. Which rule closes it to give ${show(x)}?`,
        "∨E": `Line 1 is ${show(`(${x}) | (${y})`)}. One subproof assumes ${show(x)} and ends with ${show(z)}, and another assumes ${show(y)} and ends with ${show(z)}. Which rule gives ${show(z)}?`,
        "↔I": `One subproof assumes ${show(x)} and ends with ${show(y)}, and another assumes ${show(y)} and ends with ${show(x)}. Which rule gives ${show(`(${x}) <-> (${y})`)}?`,
      }[kind];
      // What the question shows, as data for the check: each subproof (its assumption and its last line, null for ⊥), any line before them, and the result.
      const shown = {
        "→I": { subs: [[x, y]], line: null, gives: `(${x}) -> (${y})` },
        "¬I": { subs: [[x, null]], line: null, gives: `~(${x})` },
        IP: { subs: [[`~(${x})`, null]], line: null, gives: x },
        "∨E": {
          subs: [
            [x, z],
            [y, z],
          ],
          line: `(${x}) | (${y})`,
          gives: z,
        },
        "↔I": {
          subs: [
            [x, y],
            [y, x],
          ],
          line: null,
          gives: `(${x}) <-> (${y})`,
        },
      }[kind] as { subs: [string, string | null][]; line: string | null; gives: string };
      const why = {
        "→I": "→I turns a subproof from A to B into A → B",
        "¬I": "¬I turns a subproof from A to ⊥ into ¬A",
        IP: "IP, indirect proof, turns a subproof from ¬A to ⊥ into A",
        "∨E": "∨E, proof by cases, gives C from A ∨ B and a subproof from each side to C",
        "↔I": "↔I gives A ↔ B from a subproof each way",
      }[kind];
      const others = rng.shuffle((["→I", "¬I", "IP", "∨E", "↔I"] as const).filter((r) => r !== kind)).slice(0, 3);
      const item = word(prompt, kind, {
        accept: RULE_WORDS[kind],
        explanation: `${why}.`,
        hints: ["What does the subproof assume, and what does it end with?"],
        check: closeCheck(shown.subs, shown.line, shown.gives),
      });
      return { ...item, wrong: [...others] };
    },
  }),
  quick({
    id: "logic.fitch-subproofs.assume",
    concept: "logic.fitch-subproofs",
    slot: "dd-strategy",
    seconds: 35,
    make(rng) {
      const kind = rng.pick(["→I", "¬I", "IP"] as const);
      const pickA = () => fill(rng, rng.pick(["A", "A & B", "A | B", "~A", "A -> B"]), PQR, 0.2);
      const pickB = () => fill(rng, rng.pick(["C", "B | C", "~B"]), PQR, 0.2);
      let a = pickA();
      let b = pickB();
      // An if whose then part follows from its if part needs no subproof worth asking about.
      while (kind === "→I" && valid([a], b)) [a, b] = [pickA(), pickB()];
      const letter = rng.pick(PQR);
      const goal = kind === "→I" ? `(${a}) -> (${b})` : kind === "¬I" ? `~(${a})` : letter;
      const right = kind === "IP" ? `~${letter}` : a;
      const wrong =
        kind === "→I"
          ? [b, goal, `~(${a})`]
          : kind === "¬I"
            ? [`~(${a})`, `(${a}) & ~(${a})`, `(${a}) | ~(${a})`]
            : [letter, `~~${letter}`, `${letter} | ~${letter}`];
      const options = [right, ...wrong].filter((o, i, all) => all.findIndex((p) => show(p) === show(o)) === i);
      // →I: the assumption, with the then part, makes the goal. ¬I and IP: the assumption's negation is the goal.
      const g = `(lambda P, Q, R: ${pyOf(goal)})(*r)`;
      const test =
        kind === "→I"
          ? `all(((not f(*r)) or (lambda P, Q, R: ${pyOf(b)})(*r)) == ${g} for r in ${pyProduct(3)})`
          : `all((not f(*r)) == ${g} for r in ${pyProduct(3)})`;
      const item = word(
        `To prove ${show(goal)} by ${kind}, which sentence do you assume to open the subproof?`,
        show(right),
        {
          explanation:
            kind === "→I"
              ? `→I proves an if by assuming its if part, ${show(a)}, and reaching its then part.`
              : kind === "¬I"
                ? `¬I proves a negation by assuming the sentence without its not, ${show(a)}, and reaching ⊥.`
                : `IP proves ${letter} by assuming its negation, ${show(right)}, and reaching ⊥.`,
          hints: [`What does ${kind} need the subproof to assume?`],
          check: onlyOneCheck(PQR, options, test),
        },
      );
      return { ...item, wrong: options.slice(1).map(show) };
    },
  }),
  slow({
    id: "logic.fitch-subproofs.prove",
    concept: "logic.fitch-subproofs",
    slot: "dd-subproofs",
    make(rng) {
      const shape = rng.pick(SUBPROOFS);
      const map = letters4(rng);
      const premises = shape.premises.map((p) => put4(p, map));
      const goal = put4(shape.goal, map);
      return fitch(`Prove $${tex(goal)}$ from the premises.`, { premises, goal }, put4(shape.proof, map), shape.hints);
    },
  }),
];

/** Fresh questions for Proofs line by line, made from a seed. */
export const generators = generated(templates);
