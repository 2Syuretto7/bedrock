import "server-only";
import { formulaForms } from "@/content/logic";
import { fitch } from "@/content/make";
import { BASIC_RULES } from "@/engine/assess/logic/fitch";
import { written } from "@/engine/learn/items";

const BASIC = [...BASIC_RULES];

/** The questions written for Proofs line by line, each served as written. */
export const questions = [
  // Rules without subproofs.
  written({
    id: "dd-mp-rule",
    concept: "logic.fitch-basics",
    mode: "fluency",
    difficulty: -1,
    seconds: 20,
    slot: "dd-rules",
    prompt: "Modus ponens is which rule in a Fitch proof?",
    question: { kind: "word" },
    key: { kind: "word", expected: "→E", accept: ["->E", "conditional elimination", "MP"] },
    wrong: ["→I", "∧E", "MT"],
    explanation:
      "→E takes a conditional apart: from A → B and A it gives B, which is modus ponens. →I builds a conditional from a subproof, and MT is modus tollens.",
    hints: ["Modus ponens uses a conditional to get its then part. Does that take the arrow apart or build one?"],
  }),
  written({
    id: "dd-and-intro",
    concept: "logic.fitch-basics",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "dd-rules",
    prompt: "Lines 2 and 5 of a proof are P and ¬Q. Which sentence can ∧I give, citing them?",
    question: { kind: "word" },
    key: { kind: "word", expected: "P ∧ ¬Q" },
    wrong: ["P ∨ ¬Q", "¬(P ∧ Q)", "P → ¬Q"],
    explanation:
      "∧I joins the two cited lines with ∧, so it gives P ∧ ¬Q, or ¬Q ∧ P. The others may follow from the two lines, but not by ∧I in one step.",
    hints: ["∧I builds one connective. Which?"],
  }),
  written({
    id: "dd-explosion-gives",
    concept: "logic.fitch-basics",
    mode: "fluency",
    difficulty: 0,
    seconds: 25,
    slot: "dd-rules",
    prompt: "A line of a proof is ⊥. What can X, explosion, give from it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "any sentence", accept: ["any sentence at all", "anything"] },
    wrong: ["only its negation", "nothing", "only a premise"],
    explanation:
      "From a contradiction, anything follows: X gives any sentence at all from ⊥. No row makes ⊥ true, so no row can be a counterexample.",
    hints: ["Can any row of a truth table make ⊥ true?"],
  }),
  written({
    id: "dd-fewest-lines",
    concept: "logic.fitch-basics",
    mode: "reasoning",
    difficulty: 0,
    seconds: 45,
    slot: "dd-rules",
    prompt:
      "What is the fewest lines a proof of R can have from the premises P ∧ Q and P → R, counting the two premise lines?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "After the two premises, ∧E gives P from line 1, and →E gives R from lines 2 and 3: four lines. →E needs P on a line of its own, so nothing shorter will do.",
    hints: ["→E needs P as a line by itself. What gives it?"],
  }),
  written({
    id: "dd-fitch-and",
    concept: "logic.fitch-basics",
    mode: "reasoning",
    difficulty: 0,
    slot: "dd-rules",
    ...fitch(
      "Prove $P \\land R$ from the premises.",
      { premises: ["P & Q", "Q -> R"], goal: "P & R" },
      `P & Q ; PR
Q -> R ; PR
Q ; &E 1
R ; ->E 2, 3
P ; &E 1
P & R ; &I 5, 4`,
      ["Take the first premise apart with ∧E.", "Which line does →E need besides the conditional?"],
    ),
  }),
  written({
    id: "dd-fitch-iff",
    concept: "logic.fitch-basics",
    mode: "reasoning",
    difficulty: 0,
    slot: "dd-rules",
    ...fitch(
      "Prove $P$ from the premises.",
      { premises: ["P <-> Q", "Q & R"], goal: "P" },
      `P <-> Q ; PR
Q & R ; PR
Q ; &E 2
P ; <->E 1, 3`,
      ["↔E gives one side of a biconditional from the other. Which side do you have?"],
    ),
  }),
  written({
    id: "dd-fitch-shortcuts",
    concept: "logic.fitch-basics",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dd-rules",
    ...fitch(
      "Prove $P$ from the premises. MT and DS are allowed.",
      { premises: ["P | Q", "Q -> R", "~R"], goal: "P" },
      `P | Q ; PR
Q -> R ; PR
~R ; PR
~Q ; MT 2, 3
P ; DS 1, 4`,
      ["What does ¬R tell you about Q?", "Once Q is ruled out, what does P ∨ Q give?"],
    ),
  }),
  written({
    id: "dd-fitch-explosion",
    concept: "logic.fitch-basics",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dd-rules",
    ...fitch(
      "Prove $Q$ from the premises $P$ and $\\lnot P$.",
      { premises: ["P", "~P"], goal: "Q" },
      `P ; PR
~P ; PR
_|_ ; ~E 1, 2
Q ; X 3`,
      ["Q appears in no premise. What can you get from a sentence and its negation?"],
    ),
  }),

  // Subproofs.
  written({
    id: "dd-cite-closed",
    concept: "logic.fitch-subproofs",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "dd-subproofs",
    prompt: "A subproof runs from line 3 to line 6 and is closed at line 7. Which of these may line 8 cite?",
    question: { kind: "word" },
    key: { kind: "word", expected: "3-6", accept: ["3 to 6", "lines 3-6"] },
    wrong: ["4", "5", "6"],
    explanation:
      "Once a subproof closes, its lines hold only on its assumption, so none of them may be cited alone. A rule that closes a subproof cites it whole, as the range 3-6.",
    hints: ["Lines inside a subproof hold only while its assumption does."],
  }),
  written({
    id: "dd-not-intro-gives",
    concept: "logic.fitch-subproofs",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "dd-subproofs",
    prompt: "A subproof assumes A and ends with ⊥. What does ¬I give, citing it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "¬A", accept: ["~A", "not A"] },
    wrong: ["A", "⊥", "¬¬A"],
    explanation:
      "Assuming A led to a contradiction, so A is false: ¬I gives ¬A. IP is the rule that assumes ¬A and gives A.",
    hints: ["The assumption led to a contradiction. What does that say about the assumption?"],
  }),
  written({
    id: "dd-cases-second",
    concept: "logic.fitch-subproofs",
    mode: "fluency",
    difficulty: 0,
    seconds: 25,
    slot: "dd-subproofs",
    prompt: "To use ∨E on A ∨ B to reach C, the first subproof assumes A and ends with C. What does the second assume?",
    question: { kind: "word" },
    key: { kind: "word", expected: "B" },
    wrong: ["¬A", "C", "A ∨ B"],
    explanation:
      "∨E is proof by cases: one subproof for each side of the or, each ending with C. The second case is B.",
    hints: ["Each subproof is one case of the or."],
  }),
  written({
    id: "dd-assume-for-not",
    concept: "logic.fitch-subproofs",
    mode: "reasoning",
    difficulty: 0,
    seconds: 45,
    slot: "dd-strategy",
    prompt:
      "You want to prove ¬(P ∧ ¬P) with ¬I. Which sentence do you assume on the first line of the subproof? Type it with the symbols or with ~ and &.",
    question: { kind: "word" },
    key: { kind: "word", expected: "P ∧ ¬P", accept: formulaForms("P & ~P").slice(1) },
    explanation:
      "¬I proves a negation by assuming the sentence without its not and reaching ⊥. So assume P ∧ ¬P; then ∧E gives P and ¬P, and ¬E gives ⊥.",
    hints: ["¬I gives ¬A from a subproof that assumes A. What is A here?"],
  }),
  written({
    id: "dd-fewest-subproof",
    concept: "logic.fitch-subproofs",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "dd-subproofs",
    prompt: "What is the fewest lines a proof of P → (Q → P) can have, with no premises at all?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    explanation:
      "Assume P (line 1), and inside that assume Q (line 2). R repeats P as line 3, so the inner subproof runs from Q to P and →I gives Q → P (line 4). Then →I closes the outer subproof, giving P → (Q → P) (line 5). The inner subproof must end with P, which takes a line of its own.",
    hints: [
      "The goal is an if whose then part is another if. How many subproofs does that need?",
      "The inner subproof assumes Q and must end with P.",
    ],
  }),
  written({
    id: "dd-fitch-contrapositive",
    concept: "logic.fitch-subproofs",
    mode: "reasoning",
    difficulty: 1,
    slot: "dd-subproofs",
    ...fitch(
      "Prove $\\lnot Q \\to \\lnot P$ from $P \\to Q$, using the basic rules only: MT is not allowed.",
      { premises: ["P -> Q"], goal: "~Q -> ~P", rules: BASIC },
      `P -> Q ; PR
| ~Q ; AS
| | P ; AS
| | Q ; ->E 1, 3
| | _|_ ; ~E 4, 2
| ~P ; ~I 3-5
~Q -> ~P ; ->I 2-6`,
      [
        "The goal is an if. Assume its if part.",
        "Inside, the target is ¬P, a negation. What do you assume to reach it?",
      ],
    ),
  }),
  written({
    id: "dd-fitch-curry",
    concept: "logic.fitch-subproofs",
    mode: "reasoning",
    difficulty: 1,
    slot: "dd-subproofs",
    ...fitch(
      "Prove $P \\to (Q \\to R)$ from $(P \\land Q) \\to R$.",
      { premises: ["(P & Q) -> R"], goal: "P -> (Q -> R)" },
      `(P & Q) -> R ; PR
| P ; AS
| | Q ; AS
| | P & Q ; &I 2, 3
| | R ; ->E 1, 4
| Q -> R ; ->I 3-5
P -> (Q -> R) ; ->I 2-6`,
      [
        "The goal is an if inside an if, so you need a subproof inside a subproof.",
        "With P and Q both assumed, what can ∧I build?",
      ],
    ),
  }),
  written({
    id: "dd-fitch-or-swap",
    concept: "logic.fitch-subproofs",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "dd-strategy",
    ...fitch(
      "Prove $Q \\lor P$ from $P \\lor Q$.",
      { premises: ["P | Q"], goal: "Q | P" },
      `P | Q ; PR
| P ; AS
| Q | P ; |I 2
| Q ; AS
| Q | P ; |I 4
Q | P ; |E 1, 2-3, 4-5`,
      ["The premise is an or. Prove the goal once in each case.", "In each case, ∨I builds the or you need."],
    ),
  }),
  written({
    id: "dd-fitch-double-not",
    concept: "logic.fitch-subproofs",
    mode: "reasoning",
    difficulty: 1,
    slot: "dd-strategy",
    ...fitch(
      "Prove $P$ from $\\lnot\\lnot P$, using the basic rules only: DNE is not allowed.",
      { premises: ["~~P"], goal: "P", rules: BASIC },
      `~~P ; PR
| ~P ; AS
| _|_ ; ~E 2, 1
P ; IP 2-3`,
      ["The goal is a single letter. Which rule proves a sentence by assuming its negation?"],
    ),
  }),
  written({
    id: "dd-fitch-de-morgan",
    concept: "logic.fitch-subproofs",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "dd-strategy",
    ...fitch(
      "Prove $\\lnot P \\land \\lnot Q$ from $\\lnot (P \\lor Q)$, using the basic rules only.",
      { premises: ["~(P | Q)"], goal: "~P & ~Q", rules: BASIC },
      `~(P | Q) ; PR
| P ; AS
| P | Q ; |I 2
| _|_ ; ~E 3, 1
~P ; ~I 2-4
| Q ; AS
| P | Q ; |I 6
| _|_ ; ~E 7, 1
~Q ; ~I 6-8
~P & ~Q ; &I 5, 9`,
      [
        "The goal is an and: prove each side, then join them.",
        "To prove ¬P, assume P. What can you build from P that clashes with the premise?",
      ],
    ),
  }),
];
