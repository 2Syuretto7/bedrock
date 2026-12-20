import "server-only";
import { withTries } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Floats, and numbers that stay exact, each served as written. */
export const questions = [
  written({
    id: "fl-sum",
    concept: "py.float-representation",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "fl-sum",
    prompt: "What does this print?",
    question: {
      kind: "choice",
      options: ["`True`", "`False`"],
      code: `print(0.1 * 3 == 0.3)
`,
    },
    key: { kind: "choice", correct: 1, options: 2 },
    explanation:
      "0.1 is stored a hair above a tenth, and three of those land on 0.30000000000000004, while 0.3 is stored as the float nearest to 0.3. The two are different floats, so == is False.",
    hints: ["Is 0.1 stored exactly?", "Three slightly-off tenths need not land on the float nearest 0.3."],
    run: "stdout",
  }),
  written({
    id: "fl-which-exact",
    concept: "py.float-representation",
    mode: "reasoning",
    seconds: 90,
    difficulty: 0.5,
    slot: "fl-sum",
    version: "2",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(0.5 + 0.125 == 0.625)
print(0.3 + 0.6 == 0.9)
`,
    },
    key: { kind: "output", expected: "True\nFalse" },
    explanation:
      "0.5, 0.125 and 0.625 are 1/2, 1/8 and 5/8, whose denominators are powers of 2, so a float holds each exactly and the sum is exact: True. 0.3, 0.6 and 0.9 have a 5 in their denominators (3/10, 3/5, 9/10), so their binary digits repeat for ever and each is stored a hair off; 0.3 + 0.6 lands on a different float from 0.9, so the second line prints False.",
    hints: ["Write each as a fraction in simplest form.", "Which have a power of 2 as their denominator?"],
  }),
  written({
    id: "fl-figures",
    concept: "py.float-representation",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "fl-figures",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(0.5 + 0.25)
print(2 ** 0.5 * 2 ** 0.5)
print(1e16 + 1)
`,
    },
    key: {
      kind: "output",
      expected: `0.75
2.0000000000000004
1e+16`,
    },
    explanation:
      "0.5 and 0.25 are exact in binary, so their sum is exact. √2 is rounded when stored, so its square lands a hair above 2. 10¹⁶ + 1 needs 17 significant figures, one more than a float keeps, so the 1 is lost.",
    hints: ["Are 0.5 and 0.25 exact in binary?", "How many significant figures does 10¹⁶ + 1 need?"],
  }),
  written({
    id: "fl-sci",
    concept: "py.float-representation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fl-sci",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(0.00001)
print(123456789.0 * 1e10)
print(2.5e-3 * 4)
`,
    },
    key: {
      kind: "output",
      expected: `1e-05
1.23456789e+18
0.01`,
    },
    wrong: ["0.00001\n1.23456789e+18\n0.01", "1e-05\n1234567890000000000.0\n0.01", "1e-5\n1.23456789e+18\n0.01"],
    explanation:
      "Python prints very small and very large floats in scientific notation, with e for × 10 to the power: 1e-05 is 1 × 10⁻⁵. 2.5 × 10⁻³ × 4 = 10 × 10⁻³ = 0.01, which is printed plainly.",
    hints: ["e-05 means times 10 to the power −5.", "Work out 2.5 × 10⁻³ × 4 before deciding how it prints."],
  }),
  written({
    id: "fl-isclose",
    concept: "py.float-comparison",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fl-isclose",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `import math

a = 0.1 + 0.2
print(a == 0.3)
print(math.isclose(a, 0.3))
print(abs(a - 0.3) < 1e-9)
`,
    },
    key: {
      kind: "output",
      expected: `False
True
True`,
    },
    wrong: ["True\nTrue\nTrue", "False\nFalse\nFalse", "False\nTrue\nFalse"],
    explanation:
      "a is 0.30000000000000004, so == is False. But it is within a billionth of 0.3, relatively and absolutely, so both the isclose test and the hand-written tolerance test say True.",
    hints: ["What is 0.1 + 0.2 as a float?", "How far is it from 0.3?"],
  }),
  written({
    id: "fl-big",
    concept: "py.exact-fractions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fl-big",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `print(10 ** 20 + 1)
print(1e20 + 1)
`,
    },
    key: {
      kind: "output",
      expected: `100000000000000000001
1e+20`,
    },
    wrong: [
      "100000000000000000001\n100000000000000000001",
      "1e+20\n1e+20",
      "100000000000000000001\n1.00000000000000000001e+20",
    ],
    explanation:
      "An int is exact at any size, so 10²⁰ + 1 keeps its last 1. The float 1e20 keeps only about 16 significant figures, so adding 1 changes nothing, and the result prints as 1e+20.",
    hints: ["An int keeps every digit.", "How many significant figures does a float keep?"],
  }),
  written({
    id: "fl-fraction",
    concept: "py.exact-fractions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fl-fraction",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from fractions import Fraction

x = Fraction(1, 10) + Fraction(2, 10)
print(x)
print(x == Fraction(3, 10))
print(Fraction(84, 126))
`,
    },
    key: {
      kind: "output",
      expected: `3/10
True
2/3`,
    },
    wrong: ["0.3\nTrue\n2/3", "3/10\nFalse\n2/3", "3/10\nTrue\n84/126"],
    explanation:
      "Fractions are exact, so a tenth plus two tenths is exactly three tenths, printed as 3/10, and it equals Fraction(3, 10). A Fraction is always kept in simplest form, so 84/126 is stored and printed as 2/3.",
    hints: ["Fractions add exactly, as on paper.", "A Fraction is always kept in simplest form."],
  }),
  written({
    id: "fl-true-value",
    concept: "py.exact-fractions",
    mode: "reasoning",
    seconds: 105,
    difficulty: 0.5,
    slot: "fl-true-value",
    version: "2",
    prompt: "What does this program print?",
    question: {
      kind: "output",
      code: `from fractions import Fraction

print(Fraction(0.375))
print(Fraction(0.1) == Fraction(1, 10))
`,
    },
    key: { kind: "output", expected: "3/8\nFalse" },
    explanation:
      "Fraction of a float shows the exact value the float holds, which is always a whole number over a power of 2. 0.375 is 3/8, and 8 is a power of 2, so the float holds it exactly and Fraction gives 3/8. A tenth is not: the float written 0.1 holds 3602879701896397/36028797018963968, whose denominator is 2⁵⁵. That is very near a tenth, but not a tenth, so the comparison is False.",
    hints: ["What kinds of denominator can a float have?", "Is 1/10 a whole number over a power of 2?"],
  }),
  written({
    id: "fl-fix-balance",
    concept: "py.float-comparison",
    mode: "reasoning",
    difficulty: 0,
    slot: "fl-fix-balance",
    prompt:
      "The account balances, but the program says it does not. Fix the comparison so it prints `Balanced: True`, without changing `debit` or `credit`.",
    question: {
      kind: "code",
      fileName: "balance.py",
      starterCode: `# The two sides of an account should balance.
import math

debit = 0.1 + 0.7
credit = 0.8
print(f"Balanced: {debit == credit}")
`,
      tests: withTries(
        `def test_values_unchanged():
    expect_close(debit, 0.8)
    expect_equal(credit, 0.8)


def test_line():
    expect_equal(output(), "Balanced: True\\n")
`,
        [
          { set: { debit: "0.1 + 0.2", credit: "0.3" }, prints: "Balanced: True\n" },
          { set: { debit: "0.1 + 0.7", credit: "0.9" }, prints: "Balanced: False\n" },
        ],
      ),
    },
    solution: `# The two sides of an account should balance.
import math

debit = 0.1 + 0.7
credit = 0.8
print(f"Balanced: {math.isclose(debit, credit)}")
`,
    hints: ["Is 0.1 + 0.7 stored as exactly 0.8?", "Ask whether the two are close, not whether they are equal."],
  }),
  written({
    id: "fl-write-exact",
    concept: "py.exact-fractions",
    mode: "reasoning",
    difficulty: 0,
    slot: "fl-fix-balance",
    prompt:
      "Set `total` to $\\tfrac{1}{3} + \\tfrac{1}{6} + \\tfrac{1}{4}$ as an exact `Fraction`, then print it. It should print `3/4`.",
    question: {
      kind: "code",
      fileName: "exact.py",
      starterCode: `# Add a third, a sixth and a quarter, exactly.
from fractions import Fraction
`,
      tests: `from fractions import Fraction


def test_total_is_a_fraction():
    expect_equal(type(total), Fraction)


def test_total():
    expect_equal(total, Fraction(3, 4))


def test_line():
    expect_equal(output(), "3/4\\n")
`,
    },
    solution: `# Add a third, a sixth and a quarter, exactly.
from fractions import Fraction

total = Fraction(1, 3) + Fraction(1, 6) + Fraction(1, 4)
print(total)
`,
    hints: ["Fraction(1, 3) is exactly a third.", "Add the three Fractions, then print the total."],
  }),
  written({
    id: "fl-write-agree",
    concept: "py.float-comparison",
    mode: "reasoning",
    difficulty: 0,
    slot: "fl-fix-balance",
    prompt:
      "Set `agree` to whether the two losses agree to a relative tolerance of one in a million, using `math.isclose`, then print `Agree: True` from it.",
    question: {
      kind: "code",
      fileName: "agree.py",
      starterCode: `# The same model, evaluated on two machines, reports two losses.
import math

loss_a = 0.4182736
loss_b = 0.4182739
`,
      tests: withTries(
        `def test_losses_unchanged():
    expect_equal((loss_a, loss_b), (0.4182736, 0.4182739))


def test_agree():
    expect_equal(agree, True)


def test_line():
    expect_equal(output(), "Agree: True\\n")
`,
        [
          { set: { loss_a: "0.5", loss_b: "0.51" }, names: { agree: "False" }, prints: "Agree: False\n" },
          { set: { loss_a: "2.0", loss_b: "2.0000001" }, names: { agree: "True" }, prints: "Agree: True\n" },
          { set: { loss_a: "0.1 + 0.2", loss_b: "0.3" }, names: { agree: "True" }, prints: "Agree: True\n" },
        ],
      ),
    },
    solution: `# The same model, evaluated on two machines, reports two losses.
import math

loss_a = 0.4182736
loss_b = 0.4182739
agree = math.isclose(loss_a, loss_b, rel_tol=1e-6)
print(f"Agree: {agree}")
`,
    hints: ["One in a million is 1e-6.", "Pass it to math.isclose as rel_tol."],
  }),
];
