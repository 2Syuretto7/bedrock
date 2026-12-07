import "server-only";
import { columnCheck, onlyOneCheck, pyOf, pyRows, rowCheck } from "@/content/logic";
import { program, truthTable } from "@/content/make";
import { written } from "@/engine/learn/items";

const PQ = ["P", "Q"];
const ROWS = (n: number) => `__import__("itertools").product([True, False], repeat=${n})`;

/** The questions written for Statements and truth tables, each served as written. */
export const questions = [
  // The connectives.
  written({
    id: "st-false-once",
    concept: "logic.connectives",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "st-meaning",
    prompt:
      "Which connective makes a sentence P _ Q false in exactly one row of its table, the row where P is true and Q is false?",
    question: { kind: "word" },
    key: { kind: "word", expected: "→", accept: ["->", "implies", "if then"] },
    wrong: ["∧", "∨", "↔"],
    explanation:
      "P → Q is broken only when P holds and Q does not, so that is its one false row. P ∧ Q is false in three rows, P ∨ Q is false only where both are false, and P ↔ Q is false in the two rows where P and Q differ.",
    hints: ["For each connective, in how many of the four rows is it false?"],
  }),
  written({
    id: "st-false-if-part",
    concept: "logic.connectives",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "st-meaning",
    prompt: "P is false. Which of these sentences is true whatever Q is?",
    question: { kind: "word" },
    key: { kind: "word", expected: "P → Q" },
    wrong: ["P ∧ Q", "P ∨ Q", "P ↔ Q"],
    explanation:
      "An if whose if part is false is not broken, so P → Q is true for either value of Q. With P false, P ∧ Q is false, while P ∨ Q and P ↔ Q are true only when Q is true or false respectively, so they depend on Q.",
    hints: ["Try Q true and Q false in each sentence, with P false."],
    check: onlyOneCheck(PQ, ["P -> Q", "P & Q", "P | Q", "P <-> Q"], "f(False, True) and f(False, False)"),
  }),
  written({
    id: "st-both-true",
    concept: "logic.connectives",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "st-meaning",
    prompt: "P and Q are both true. Which of these sentences is false?",
    question: { kind: "word" },
    key: { kind: "word", expected: "P ↔ ¬Q" },
    wrong: ["P ∨ Q", "P → Q", "¬P → Q"],
    explanation:
      "With Q true, ¬Q is false, so P ↔ ¬Q has a true side and a false side, and is false. P ∨ Q and P → Q are true, and ¬P → Q has a false if part, so it is true too.",
    hints: ["Work out ¬P and ¬Q first, then each sentence."],
    check: onlyOneCheck(PQ, ["P <-> ~Q", "P | Q", "P -> Q", "~P -> Q"], "not f(True, True)"),
  }),
  written({
    id: "st-not-or",
    concept: "logic.connectives",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "st-brackets",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `a = False
b = True
print(not a or b)
print(not (a or b))`,
    },
    key: { kind: "output", expected: "True\nFalse" },
    wrong: ["True\nTrue", "False\nFalse", "False\nTrue"],
    explanation:
      "not applies to the smallest piece after it, so not a or b is (not a) or b, which is True or True, True. In not (a or b), the brackets come first: a or b is True, and not True is False.",
    hints: ["What does the not cover in each line?"],
  }),
  written({
    id: "st-broken-if",
    concept: "logic.connectives",
    mode: "reasoning",
    difficulty: 0,
    seconds: 45,
    slot: "st-meaning",
    prompt:
      "The sentence P → Q is false. Give the values of P and Q, P's first, as T or F: for example, FT would mean P is false and Q is true.",
    question: { kind: "word" },
    key: { kind: "word", expected: "TF" },
    explanation:
      "An if is broken in one case only: its if part true and its then part false. So P is true and Q is false, TF.",
    hints: ["When is a promise of the form if P then Q broken?"],
    check: rowCheck(PQ, `not ${pyOf("P -> Q")}`),
  }),
  written({
    id: "st-exactly-one",
    concept: "logic.connectives",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "st-tables",
    ...truthTable("Fill in the column of ¬(P ↔ Q), which says that exactly one of P and Q is true.", "~(P <-> Q)", {
      explanation:
        "P ↔ Q is true where P and Q agree, in the first and last rows, so ¬(P ↔ Q) is true where they differ: F, T, T, F from the top. That is exactly one of the two true.",
      hints: ["Work out P ↔ Q first, then turn each value over."],
    }),
  }),
  written({
    id: "st-write-connectives",
    concept: "logic.connectives",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "st-brackets",
    ...program(
      "Python has no arrow and no double arrow. Define `implies(p, q)`, `iff(p, q)` and `exactly_one(p, q)` that return, for booleans `p` and `q`, the truth of P → Q, of P ↔ Q, and of exactly one of P and Q being true, as `True` or `False`.",
      {
        fileName: "connectives.py",
        starterCode: `def implies(p, q):
    return q


def iff(p, q):
    return p and q


def exactly_one(p, q):
    return p or q
`,
        tests: `ROWS = [(True, True), (True, False), (False, True), (False, False)]


def test_implies():
    expect_equal([implies(p, q) for p, q in ROWS], [True, False, True, True])


def test_iff():
    expect_equal([iff(p, q) for p, q in ROWS], [True, False, False, True])


def test_exactly_one():
    expect_equal([exactly_one(p, q) for p, q in ROWS], [False, True, True, False])
`,
      },
      `def implies(p, q):
    return (not p) or q


def iff(p, q):
    return p == q


def exactly_one(p, q):
    return p != q
`,
      [
        "P → Q is false only when p is True and q is False. Which of not, and and or says that?",
        "For two booleans, which comparison is True exactly when they agree, and which when they differ?",
      ],
    ),
  }),

  // Truth tables.
  written({
    id: "st-32-rows",
    concept: "logic.truth-tables",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "st-rows",
    prompt: "A sentence's truth table has 32 rows. How many different letters does the sentence have?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["16", "6", "4"],
    explanation: "A table on n letters has 2ⁿ rows, and 2⁵ = 32, so the sentence has 5 letters.",
    hints: ["Each letter doubles the number of rows."],
    check: "next(n for n in range(10) if 2 ** n == 32)",
  }),
  written({
    id: "st-and-column",
    concept: "logic.truth-tables",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "st-rows",
    prompt:
      "In the usual order, the rows give P and Q the values TT, TF, FT and FF. Which is the column of P ∧ Q, from the top row down?",
    question: { kind: "word" },
    key: { kind: "word", expected: "TFFF" },
    wrong: ["TTTF", "FTTT", "TFFT"],
    explanation: "P ∧ Q is true only where both are true, which is the top row alone: TFFF.",
    hints: ["In which of the four rows are P and Q both true?"],
    check: columnCheck(PQ, "P & Q"),
  }),
  written({
    id: "st-one-row",
    concept: "logic.truth-tables",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "st-tables",
    prompt: "(P ∨ Q) ∧ ¬P is true in exactly one row of its truth table. Which? Give P's value, then Q's, as T or F.",
    question: { kind: "word" },
    key: { kind: "word", expected: "FT" },
    wrong: ["TF", "TT", "FF"],
    explanation: "¬P needs P false, and then P ∨ Q needs Q true. So the one row is P false and Q true, FT.",
    hints: ["What does ¬P say about P? Then what must Q be?"],
    check: rowCheck(PQ, pyOf("(P | Q) & ~P")),
  }),
  written({
    id: "st-which-column",
    concept: "logic.truth-tables",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "st-tables",
    prompt: "Which sentence has the column TTFT, with the rows in the usual order TT, TF, FT, FF for P and Q?",
    question: { kind: "word" },
    key: { kind: "word", expected: "Q → P" },
    wrong: ["P → Q", "P ∨ Q", "P ↔ Q"],
    explanation:
      "The column is false only in the third row, where P is false and Q is true. An if is false only when its if part is true and its then part false, so the if part is Q and the then part P: Q → P.",
    hints: ["Find the one false row. Which if is broken there?"],
    check: onlyOneCheck(
      PQ,
      ["Q -> P", "P -> Q", "P | Q", "P <-> Q"],
      `[f(*row) for row in ${ROWS(2)}] == [True, True, False, True]`,
    ),
  }),
  written({
    id: "st-tautology",
    concept: "logic.truth-tables",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "st-tables",
    prompt: "Which of these sentences is a tautology?",
    question: { kind: "word" },
    key: { kind: "word", expected: "¬(P ∧ ¬P)" },
    wrong: ["P → ¬P", "P ∧ ¬P", "P ∨ Q"],
    explanation:
      "P ∧ ¬P is false in every row, as P cannot be true and false at once, so its negation ¬(P ∧ ¬P) is true in every row: a tautology. P → ¬P is false where P is true, and P ∨ Q where both are false.",
    hints: ["A tautology is true in every row. For each option, look for a row that makes it false."],
    check: onlyOneCheck(PQ, ["~(P & ~P)", "P -> ~P", "P & ~P", "P | Q"], `all(f(*row) for row in ${ROWS(2)})`),
  }),
  written({
    id: "st-both-ways",
    concept: "logic.truth-tables",
    mode: "reasoning",
    difficulty: 0,
    seconds: 75,
    slot: "st-tables",
    ...truthTable("Fill in the column of (P → Q) ∧ (Q → P).", "(P -> Q) & (Q -> P)", {
      explanation:
        "P → Q is T, F, T, T and Q → P is T, T, F, T, so both hold in the first and last rows only: T, F, F, T. That is the column of P ↔ Q: an if both ways round says the two have the same value.",
      hints: ["Work out a column for P → Q and one for Q → P, then join them with and."],
    }),
  }),
  written({
    id: "st-classify",
    concept: "logic.truth-tables",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "st-tables",
    prompt:
      "Is ¬(P → (Q → P)) a tautology, a contradiction, or neither? Type one word: tautology, contradiction or neither.",
    question: { kind: "word" },
    key: { kind: "word", expected: "contradiction" },
    explanation:
      "Q → P can only be false when P is false, and then P → (Q → P) has a false if part, so it is true. So P → (Q → P) is true in every row, and its negation is false in every row: a contradiction.",
    hints: [
      "Could P → (Q → P) ever be false? It would need P true and Q → P false.",
      "If a sentence is true in every row, what is its negation?",
    ],
    check: `(lambda col: "tautology" if all(col) else "contradiction" if not any(col) else "neither")(${pyRows(
      PQ,
      pyOf("~(P -> (Q -> P))"),
    )})`,
  }),
  written({
    id: "st-write-table",
    concept: "logic.truth-tables",
    mode: "reasoning",
    difficulty: 1,
    slot: "st-tables",
    ...program(
      "Define `truth_table(f, n)` that returns the list of `f`'s values over every row of a truth table on `n` letters, in the usual order, all `True` first. `f` is a function of `n` booleans. `itertools.product([True, False], repeat=n)` gives every row as a tuple, in that order, and `f(*row)` calls `f` with a row's values as its arguments. Then define `is_tautology(f, n)`.",
      {
        fileName: "tables.py",
        starterCode: `import itertools


def truth_table(f, n):
    return []


def is_tautology(f, n):
    return False
`,
        tests: `def both(p, q):
    return p and q


def if_then(p, q):
    return (not p) or q


def first(p, q, r):
    return p


def last(p, q, r):
    return r


def excluded_middle(p):
    return p or not p


def either_way(p, q):
    return ((not p) or q) or ((not q) or p)


def test_two_letters():
    expect_equal(truth_table(both, 2), [True, False, False, False])
    expect_equal(truth_table(if_then, 2), [True, False, True, True])


def test_three_letters():
    expect_equal(truth_table(first, 3), [True, True, True, True, False, False, False, False])
    expect_equal(truth_table(last, 3), [True, False, True, False, True, False, True, False])


def test_tautologies():
    expect_equal(is_tautology(excluded_middle, 1), True)
    expect_equal(is_tautology(either_way, 2), True)
    expect_equal(is_tautology(both, 2), False)
    expect_equal(is_tautology(if_then, 2), False)
`,
      },
      `import itertools


def truth_table(f, n):
    return [f(*row) for row in itertools.product([True, False], repeat=n)]


def is_tautology(f, n):
    return all(truth_table(f, n))
`,
      [
        "Build the list with a comprehension over the rows that itertools.product gives.",
        "A tautology is true in every row. Which built-in function says whether every item of a list is true?",
      ],
    ),
  }),
];
