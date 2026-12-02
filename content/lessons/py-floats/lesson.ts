import { defineLesson } from "@/content/types";

export const lesson = defineLesson({
  id: "py-floats",
  title: "Floats, and numbers that stay exact",
  dek: "Why 0.1 + 0.2 is not 0.3: how a float stores a number in binary, how to compare floats safely, and the exact types Python offers when a hair's error is not good enough.",
  minutes: 50,
  teaches: [
    { id: "py.float-representation", title: "A float is a binary fraction with about 16 significant figures" },
    { id: "py.float-comparison", title: "Comparing floats with a tolerance: math.isclose" },
    { id: "py.exact-fractions", title: "Exact numbers: whole ints, and fractions.Fraction" },
  ],
  requires: ["py.int-float", "py.comparisons", "num.scientific-notation", "num.fractions"],
  revisits: [
    "py.boolean-logic",
    "py.imports",
    "py.builtins",
    "num.binary",
    "num.rounding",
    "num.estimation",
    "num.equivalent-fractions",
  ],
  tries: [
    {
      id: "fl-try-tenth",
      fileName: "tenth.py",
      code: 'print(0.1 + 0.2)\nprint(f"{0.1:.20f}")\nprint(f"{0.75:.20f}")\n',
    },
  ],
  questions: [
    {
      id: "fl-recall",
      kind: "output",
      code: "x = 7\nprint(not x > 3 or x == 7.0)\nprint(x % 2 == 1 and x < 5)\n",
    },
    {
      id: "fl-sum",
      kind: "choice",
      options: ["`True`", "`False`"],
      code: "print(0.1 * 3 == 0.3)\n",
    },
    {
      id: "fl-which-exact",
      kind: "choice",
      options: ["0.1", "0.3", "0.75", "0.2"],
    },
    {
      id: "fl-figures",
      kind: "output",
      code: "print(0.5 + 0.25)\nprint(2 ** 0.5 * 2 ** 0.5)\nprint(1e16 + 1)\n",
    },
    {
      id: "fl-sci",
      kind: "output",
      code: "print(0.00001)\nprint(123456789.0 * 1e10)\nprint(2.5e-3 * 4)\n",
    },
    {
      id: "fl-isclose",
      kind: "output",
      code: "import math\n\na = 0.1 + 0.2\nprint(a == 0.3)\nprint(math.isclose(a, 0.3))\nprint(abs(a - 0.3) < 1e-9)\n",
    },
    {
      id: "fl-big",
      kind: "output",
      code: "print(10 ** 20 + 1)\nprint(1e20 + 1)\n",
    },
    {
      id: "fl-fraction",
      kind: "output",
      code: "from fractions import Fraction\n\nx = Fraction(1, 10) + Fraction(2, 10)\nprint(x)\nprint(x == Fraction(3, 10))\nprint(Fraction(84, 126))\n",
    },
    {
      id: "fl-true-value",
      kind: "choice",
      options: ["A power of 2", "A power of 10", "A power of 5", "A multiple of 3"],
      code: "from fractions import Fraction\n\nprint(Fraction(0.1))\n",
    },
    {
      id: "fl-fix-balance",
      kind: "code",
      fileName: "balance.py",
      starterCode:
        '# The two sides of an account should balance.\nimport math\n\ndebit = 0.1 + 0.7\ncredit = 0.8\nprint(f"Balanced: {debit == credit}")\n',
      tests: `def test_values_unchanged():
    expect_close(debit, 0.8)
    expect_equal(credit, 0.8)


def test_line():
    expect_equal(output(), "Balanced: True\\n")
`,
    },
    {
      id: "fl-write-exact",
      kind: "code",
      fileName: "exact.py",
      starterCode: "# Add a third, a sixth and a quarter, exactly.\nfrom fractions import Fraction\n",
      tests: `from fractions import Fraction


def test_total_is_a_fraction():
    expect_equal(type(total), Fraction)


def test_total():
    expect_equal(total, Fraction(3, 4))


def test_line():
    expect_equal(output(), "3/4\\n")
`,
    },
    {
      id: "fl-write-agree",
      kind: "code",
      fileName: "agree.py",
      starterCode:
        "# The same model, evaluated on two machines, reports two losses.\nimport math\n\nloss_a = 0.4182736\nloss_b = 0.4182739\n",
      tests: `def test_losses_unchanged():
    expect_equal((loss_a, loss_b), (0.4182736, 0.4182739))


def test_agree():
    expect_equal(agree, True)


def test_line():
    expect_equal(output(), "Agree: True\\n")
`,
    },
  ],
});
