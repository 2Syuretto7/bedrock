import "server-only";
import { onlyOneCheck, pickCheck, pyOf, pyRows } from "@/content/logic";
import { program, truthTable } from "@/content/make";
import { written } from "@/engine/learn/items";

const PQ = ["P", "Q"];

/** The questions written for If, only if and equivalence, each served as written. */
export const questions = [
  // Conditionals.
  written({
    id: "cv-converse-twin",
    concept: "logic.conditionals",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "cv-converse",
    prompt: "Which of these sentences is equivalent to the converse of P → Q?",
    question: { kind: "word" },
    key: { kind: "word", expected: "¬P → ¬Q" },
    wrong: ["¬Q → ¬P", "P → Q", "¬(Q → P)"],
    explanation:
      "The converse is Q → P, and its contrapositive, ¬P → ¬Q, says the same. That sentence is the inverse of P → Q: the converse and the inverse always agree. ¬Q → ¬P is the contrapositive of P → Q itself, which agrees with P → Q, not with its converse.",
    hints: ["Write the converse first. Which of the options is its contrapositive?"],
    check: onlyOneCheck(
      PQ,
      ["~P -> ~Q", "~Q -> ~P", "P -> Q", "~(Q -> P)"],
      `[f(*row) for row in __import__("itertools").product([True, False], repeat=2)] == ${pyRows(PQ, pyOf("Q -> P"))}`,
    ),
  }),
  written({
    id: "cv-then-false",
    concept: "logic.conditionals",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cv-converse",
    prompt: "P → Q is true and Q is false. Which of these must be true?",
    question: { kind: "word" },
    key: { kind: "word", expected: "¬P" },
    wrong: ["P", "P ∨ Q", "¬Q → P"],
    explanation:
      "If P were true, then P → Q would give Q, but Q is false. So P is false and ¬P is true. With P and Q both false, P, P ∨ Q and ¬Q → P are all false.",
    hints: ["Suppose P were true. What would P → Q then say about Q?"],
    check: onlyOneCheck(PQ, ["~P", "P", "P | Q", "~Q -> P"], "f(False, False)"),
  }),
  written({
    id: "cv-vote",
    concept: "logic.conditionals",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cv-only-if",
    prompt:
      "“You may vote only if you are on the register.” Let V be “you may vote” and R be “you are on the register”. Which sentence is it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "V → R" },
    wrong: ["R → V", "V ↔ R", "¬V → ¬R"],
    explanation:
      "V only if R says V cannot hold without R: whenever you may vote, you are on the register, V → R. It does not say that being on the register is enough to vote, which would be R → V.",
    hints: ["Only if names the part that must hold whenever the other does."],
    check: pickCheck(["R", "V"], "(not V) or R", "V -> R", ["R -> V", "V <-> R", "~V -> ~R"]),
  }),
  written({
    id: "cv-necessary",
    concept: "logic.conditionals",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "cv-only-if",
    prompt:
      "Being divisible by 2 is necessary for a whole number to be divisible by 6. Let S be “n is divisible by 6” and T be “n is divisible by 2”. Which sentence says this?",
    question: { kind: "word" },
    key: { kind: "word", expected: "S → T" },
    wrong: ["T → S", "S ↔ T", "¬S → ¬T"],
    explanation:
      "T is necessary for S when S cannot hold without T: if n is divisible by 6, it is divisible by 2, S → T. T → S would say divisibility by 2 is sufficient for divisibility by 6, which 4 shows is false.",
    hints: ["A necessary condition is the then part. Which statement is it necessary for?"],
    check: pickCheck(["S", "T"], "(not S) or T", "S -> T", ["T -> S", "S <-> T", "~S -> ~T"]),
  }),
  written({
    id: "cv-count-counterexamples",
    concept: "logic.conditionals",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cv-only-if",
    prompt:
      "Among the whole numbers from 1 to 100, how many are counterexamples to “if n is even, then n is divisible by 4”?",
    question: { kind: "number" },
    key: { kind: "number", value: 25 },
    explanation:
      "A counterexample makes the if part true and the then part false: an even number not divisible by 4. Of the 50 even numbers from 2 to 100, the 25 multiples of 4 are not counterexamples, so the other 25, 2, 6, 10 and on to 98, are.",
    hints: [
      "What must a counterexample to an if do?",
      "How many even numbers are there up to 100, and how many of them are divisible by 4?",
    ],
    check: "sum(1 for n in range(1, 101) if n % 2 == 0 and n % 4 != 0)",
  }),
  written({
    id: "cv-converse-column",
    concept: "logic.conditionals",
    mode: "reasoning",
    difficulty: 0,
    seconds: 75,
    slot: "cv-only-if",
    ...truthTable(
      "Fill in the column of (P → Q) ↔ (Q → P): a conditional if and only if its converse.",
      "(P -> Q) <-> (Q -> P)",
      {
        explanation:
          "P → Q is T, F, T, T and Q → P is T, T, F, T. They agree in the first and last rows and differ in the middle two, so the column is T, F, F, T: a conditional and its converse can have different values.",
        hints: ["Work out the column of P → Q and the column of Q → P, then compare them row by row."],
      },
    ),
  }),
  written({
    id: "cv-write-counterexample",
    concept: "logic.conditionals",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cv-converse",
    ...program(
      "A conditional about numbers is false exactly when some number makes its if part true and its then part false. Define `counterexample(if_part, then_part, numbers)` that returns the first number in `numbers` that does so, or `None` if there is none. `if_part` and `then_part` are functions that take a number and return `True` or `False`.",
      {
        fileName: "conditionals.py",
        starterCode: `def counterexample(if_part, then_part, numbers):
    for n in numbers:
        if if_part(n):
            return n
`,
        tests: `def divisible_by_4(n):
    return n % 4 == 0


def even(n):
    return n % 2 == 0


def square_even(n):
    return (n * n) % 2 == 0


def above_ten(n):
    return n > 10


def test_a_true_conditional_has_none():
    expect_equal(counterexample(divisible_by_4, even, range(1, 101)), None)
    expect_equal(counterexample(square_even, even, range(1, 101)), None)


def test_the_converse_fails():
    expect_equal(counterexample(even, divisible_by_4, range(1, 101)), 2)
    expect_equal(counterexample(even, divisible_by_4, [4, 8, 10, 12]), 10)


def test_only_the_if_part_true_counts():
    expect_equal(counterexample(above_ten, even, [3, 5, 12, 13, 15]), 13)
    expect_equal(counterexample(above_ten, even, [1, 2, 3]), None)
`,
      },
      `def counterexample(if_part, then_part, numbers):
    for n in numbers:
        if if_part(n) and not then_part(n):
            return n
    return None
`,
      [
        "A number breaks the conditional only when the if part is true and the then part is false.",
        "Return None after the loop, once every number has been tried.",
      ],
    ),
  }),

  // Equivalence.
  written({
    id: "cv-law-name",
    concept: "logic.equivalence",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "cv-laws",
    prompt: "¬(P ∨ Q) ≡ ¬P ∧ ¬Q is one of whose laws?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "De Morgan",
      accept: ["De Morgan's", "De Morgan's law", "De Morgan's laws", "Demorgan", "De Morgans"],
    },
    wrong: ["Distribution", "Contraposition", "Double negation"],
    explanation:
      "De Morgan's laws turn the not of an or into an and of nots, and the not of an and into an or of nots.",
    hints: ["Which law moves a not inside brackets, swapping and with or?"],
  }),
  written({
    id: "cv-python-negate",
    concept: "logic.equivalence",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "cv-laws",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `x = 0
print(not (x > 0 or x < 0), x == 0)
print(not (x >= 0 and x <= 9), x < 0 or x > 9)`,
    },
    key: { kind: "output", expected: "True True\nFalse False" },
    wrong: ["True False\nFalse False", "False True\nTrue False", "True True\nTrue True"],
    explanation:
      "With x 0, x > 0 or x < 0 is False, so its not is True, and x == 0 is True. x >= 0 and x <= 9 is True, so its not is False, and by De Morgan that is the same as x < 0 or x > 9, which is False.",
    hints: ["Work out the part inside the brackets first, then the not."],
  }),
  written({
    id: "cv-iff-tautology",
    concept: "logic.equivalence",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "cv-equivalent",
    prompt: "Two sentences A and B are equivalent exactly when which of these is a tautology?",
    question: { kind: "word" },
    key: { kind: "word", expected: "A ↔ B" },
    wrong: ["A → B", "A ∧ B", "A ∨ B"],
    explanation:
      "A ↔ B is true in a row exactly when A and B have the same value there, so it is true in every row exactly when they agree in every row. A → B being a tautology says only that A never holds without B.",
    hints: ["Which connective is true exactly when its two sides have the same value?"],
  }),
  written({
    id: "cv-negate-if",
    concept: "logic.equivalence",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "cv-laws",
    prompt: "Which sentence is equivalent to ¬(P → Q), the negation of P → Q?",
    question: { kind: "word" },
    key: { kind: "word", expected: "P ∧ ¬Q" },
    wrong: ["¬P → ¬Q", "P → ¬Q", "¬P ∧ Q"],
    explanation:
      "P → Q is false in one row only, P true and Q false, so its negation is true in that row alone: P ∧ ¬Q. Denying a promise says it was broken.",
    hints: ["In which single row is P → Q false? Which sentence is true in that row alone?"],
    check: onlyOneCheck(
      PQ,
      ["P & ~Q", "~P -> ~Q", "P -> ~Q", "~P & Q"],
      `[f(*row) for row in __import__("itertools").product([True, False], repeat=2)] == ${pyRows(PQ, pyOf("~(P -> Q)"))}`,
    ),
  }),
  written({
    id: "cv-distribute-column",
    concept: "logic.equivalence",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 120,
    slot: "cv-laws",
    ...truthTable("Fill in the column of (P ∧ Q) ∨ (P ∧ R).", "(P & Q) | (P & R)", {
      explanation:
        "P ∧ Q is true in the first two rows and P ∧ R in the first and third, so their or is true in the first three rows and false in the other five: T, T, T, F, F, F, F, F. That is the column of P ∧ (Q ∨ R), as distribution says.",
      hints: ["Work out a column for P ∧ Q and one for P ∧ R, then join them with or."],
    }),
  }),
  written({
    id: "cv-simplify",
    concept: "logic.equivalence",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "cv-laws",
    prompt:
      "¬(¬P ∨ Q) is equivalent to a sentence with one ∧ and one ¬. Which? Type it with ¬ and ∧, or with ~ and &, such as ¬P ∧ Q.",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "P ∧ ¬Q",
      accept: ["P∧¬Q", "¬Q ∧ P", "¬Q∧P", "P & ~Q", "P&~Q", "~Q & P", "~Q&P", "P and not Q", "not Q and P"],
    },
    explanation: "By De Morgan, ¬(¬P ∨ Q) is ¬¬P ∧ ¬Q, and by double negation ¬¬P is P, so it is P ∧ ¬Q.",
    hints: ["Move the not inside the brackets with De Morgan's law.", "What is ¬¬P?"],
    check: `("P ∧ ¬Q" if ${pyRows(PQ, pyOf("~(~P | Q)"))} == ${pyRows(PQ, pyOf("P & ~Q"))} else "different")`,
  }),
  written({
    id: "cv-write-equivalent",
    concept: "logic.equivalence",
    mode: "reasoning",
    difficulty: 1,
    slot: "cv-equivalent",
    ...program(
      "Define `differing_rows(f, g, n)` that returns the list of rows, as tuples, on which two sentences differ, in the usual order. `f` and `g` are functions of `n` booleans, and `itertools.product([True, False], repeat=n)` gives the rows as tuples, all `True` first. Then define `equivalent(f, g, n)`, which says whether they agree on every row.",
      {
        fileName: "equivalence.py",
        starterCode: `import itertools


def differing_rows(f, g, n):
    return []


def equivalent(f, g, n):
    return True
`,
        tests: `def if_then(p, q):
    return (not p) or q


def as_or(p, q):
    return (not p) or q


def contrapositive(p, q):
    return (not (not q)) or (not p)


def converse(p, q):
    return (not q) or p


def not_and(p, q, r):
    return not (p and q and r)


def nots_or(p, q, r):
    return (not p) or (not q) or (not r)


def nots_and(p, q, r):
    return (not p) and (not q) and (not r)


def test_laws_are_equivalent():
    expect_equal(equivalent(if_then, contrapositive, 2), True)
    expect_equal(equivalent(not_and, nots_or, 3), True)
    expect_equal(differing_rows(if_then, as_or, 2), [])


def test_the_converse_differs():
    expect_equal(differing_rows(if_then, converse, 2), [(True, False), (False, True)])
    expect_equal(equivalent(if_then, converse, 2), False)


def test_three_letters():
    rows = differing_rows(not_and, nots_and, 3)
    expect_equal(len(rows), 6)
    expect_equal(rows[0], (True, True, False))
    expect_equal(equivalent(not_and, nots_and, 3), False)
`,
      },
      `import itertools


def differing_rows(f, g, n):
    return [row for row in itertools.product([True, False], repeat=n) if f(*row) != g(*row)]


def equivalent(f, g, n):
    return differing_rows(f, g, n) == []
`,
      [
        "Go through the rows that itertools.product gives, and keep each row where f and g give different values.",
        "Two sentences are equivalent when no row differs.",
      ],
    ),
  }),
];
