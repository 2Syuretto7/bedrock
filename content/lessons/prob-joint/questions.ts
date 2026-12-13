import "server-only";
import { proof } from "@/content/make";
import { probpy, probpyq } from "@/content/probability";
import { written } from "@/engine/learn/items";

/** The joint mass function (x + 2y)/27 on {0, 1, 2}², in Python. */
const TABLE_27 = "{(x, y): F(x + 2 * y, 27) for x in range(3) for y in range(3)}";

/** The joint mass function (x + y)/18 on {0, 1, 2}², in Python. */
const TABLE_18 = "{(x, y): F(x + y, 18) for x in range(3) for y in range(3)}";

/** The questions written for joint laws, conditional laws and independence, each served as written. */
export const questions = [
  // Joint laws and marginals.
  written({
    id: "joint-marginal",
    concept: "prob.joint",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "pj-joint",
    prompt:
      "$X$ and $Y$ each take the values 0, 1 and 2, with joint mass function $p(x, y) = (x + y)/18$. What is $P(X = 2)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{2}" },
    wrong: ["\\frac{2}{9}", "\\frac{1}{3}", "\\frac{1}{6}"],
    explanation: "Add the row for x = 2 over every y: (2 + 3 + 4)/18 = 9/18 = 1/2. 2/9 is the single cell p(2, 2).",
    hints: ["A marginal adds the joint chances over the other variable.", "Add p(2, y) for y = 0, 1, 2."],
    check: probpyq(`(lambda p: sum(q for (x, y), q in p.items() if x == 2))(${TABLE_18})`),
  }),
  written({
    id: "joint-region",
    concept: "prob.joint",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "pj-joint",
    prompt:
      "$X$ and $Y$ each take the values 0, 1 and 2, with joint mass function $p(x, y) = (x + 2y)/27$. What is $P(X > Y)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{7}{27}" },
    wrong: ["\\frac{16}{27}", "\\frac{1}{3}", "\\frac{4}{9}"],
    explanation:
      "The cells with x > y are (1, 0), (2, 0) and (2, 1), with chances 1/27, 2/27 and 4/27: 7/27 in all. 16/27 also counts x = y.",
    hints: ["List the pairs with x greater than y.", "Add their joint chances."],
    check: probpyq(`(lambda p: sum(q for (x, y), q in p.items() if x > y))(${TABLE_27})`),
  }),
  written({
    id: "joint-density-constant",
    concept: "prob.joint",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "pj-joint",
    prompt:
      "$f(x, y) = cx^2y$ on the rectangle $0 \\le x \\le 1$, $0 \\le y \\le 2$, and 0 elsewhere, is a joint density. What is $c$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{2}" },
    wrong: ["\\frac{2}{3}", "3", "6"],
    explanation:
      "The volume is c times ∫ x² dx from 0 to 1 times ∫ y dy from 0 to 2, which is c × 1/3 × 2 = 2c/3. Setting it to 1 gives c = 3/2.",
    hints: [
      "The total volume under a joint density is 1.",
      "On a rectangle the double integral of x²y splits into two single ones.",
    ],
    check: probpyq("1 / iint(lambda x, y: x * x * y, 0, 1, lambda x: 0, lambda x: 2)"),
  }),
  written({
    id: "joint-density-prob",
    concept: "prob.joint",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pj-joint",
    prompt:
      "$(X, Y)$ has joint density $f(x, y) = 4xy$ on $[0, 1]^2$, and 0 elsewhere. What is $P(X \\le \\tfrac12, Y \\le \\tfrac12)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{16}" },
    wrong: ["\\frac{1}{4}", "\\frac{1}{8}", "\\frac{1}{2}"],
    explanation:
      "∫∫ 4xy over [0, 1/2]² is 4 × (1/8) × (1/8) = 1/16. 1/4 is the area of the square, which the density does not spread evenly.",
    hints: ["Integrate the density over the square [0, 1/2]².", "∫ x dx from 0 to 1/2 is 1/8."],
    check: probpyq("iint(lambda x, y: 4 * x * y, 0, F(1, 2), lambda x: 0, lambda x: F(1, 2))"),
  }),
  written({
    id: "joint-expect",
    concept: "prob.joint",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "pj-joint",
    prompt:
      "$X$ and $Y$ each take the values 0, 1 and 2, with joint mass function $p(x, y) = (x + y)/18$. What is $E[XY]$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{5}{3}" },
    wrong: ["\\frac{16}{9}", "1", "\\frac{4}{3}"],
    explanation:
      "Only cells with x and y both nonzero count: (1×1×2 + 1×2×3 + 2×1×3 + 2×2×4)/18 = 30/18 = 5/3. 16/9 is E[X]E[Y], which holds only for independent variables, and these are not.",
    hints: ["E[g(X, Y)] adds g(x, y) p(x, y) over every cell.", "Cells with x = 0 or y = 0 add nothing."],
    check: probpyq(`(lambda p: sum(x * y * q for (x, y), q in p.items()))(${TABLE_18})`),
  }),
  written({
    id: "joint-marginal-density",
    concept: "prob.joint",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "pj-joint",
    prompt:
      "$(X, Y)$ has joint density $f(x, y) = \\tfrac32(x^2 + y^2)$ on $[0, 1]^2$, and 0 elsewhere. What is the marginal density of $X$ at $x = \\tfrac12$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{7}{8}" },
    wrong: ["\\frac{3}{8}", "\\frac{3}{4}", "\\frac{1}{2}"],
    explanation:
      "f_X(x) = ∫ (3/2)(x² + y²) dy from 0 to 1 = (3/2)x² + 1/2, so f_X(1/2) = 3/8 + 1/2 = 7/8. 3/8 is f(1/2, 0), a single point on the slice.",
    hints: ["Integrate the joint density over y from 0 to 1.", "Then put x = 1/2."],
    check: probpyq("mass(lambda y: F(3, 2) * (F(1, 4) + y * y), 0, 1)"),
  }),
  written({
    id: "joint-triangle-mean",
    concept: "prob.joint",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "pj-joint",
    prompt:
      "$(X, Y)$ has density 2 on the triangle $0 \\le y \\le x \\le 1$, and 0 elsewhere. What is $E[Y]$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{3}" },
    explanation:
      "E[Y] = ∫ from 0 to 1 of ∫ from 0 to x of 2y dy dx = ∫ x² dx = 1/3. Or: the marginal of Y is 2(1 − y), whose mean is 1/3.",
    hints: ["Set up the double integral of y times the density over the triangle.", "For fixed x, y runs from 0 to x."],
    check: probpyq("iint(lambda x, y: 2 * y, 0, 1, lambda x: 0, lambda x: x)"),
  }),
  written({
    id: "joint-dice-gap",
    concept: "prob.joint",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "pj-joint",
    prompt:
      "Two fair dice are thrown; $X$ is the smaller number and $Y$ the larger. What is $E[Y - X]$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{35}{18}" },
    explanation:
      "Y − X is the gap between the dice. It is 0 on 6 throws, and d on 2(6 − d) throws for d = 1 to 5: (10 + 16 + 18 + 16 + 10)/36 = 70/36 = 35/18.",
    hints: ["Y − X is the difference between the two dice, larger minus smaller.", "Count the throws with each gap d."],
    check: probpyq("E(law(lambda a, b: max(a, b) - min(a, b), dice()))"),
  }),
  written({
    id: "joint-cov-density",
    concept: "prob.joint",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "pj-joint",
    prompt:
      "$(X, Y)$ has joint density $f(x, y) = x + y$ on $[0, 1]^2$, and 0 elsewhere. What is $\\operatorname{Cov}(X, Y)$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-\\frac{1}{144}" },
    explanation:
      "E[X] = ∫ x(x + 1/2) dx = 7/12, and E[Y] = 7/12 by symmetry. E[XY] = ∫∫ xy(x + y) = 1/6 + 1/6 = 1/3. So Cov = 1/3 − 49/144 = −1/144.",
    hints: ["Find E[X] from the marginal x + 1/2.", "E[XY] = ∫∫ (x²y + xy²) dx dy."],
    check: probpyq(
      "(lambda f: iint(lambda x, y: x * y * f(x, y), 0, 1, lambda x: 0, lambda x: 1) - iint(lambda x, y: x * f(x, y), 0, 1, lambda x: 0, lambda x: 1) * iint(lambda x, y: y * f(x, y), 0, 1, lambda x: 0, lambda x: 1))(lambda x, y: x + y)",
    ),
  }),
  written({
    id: "joint-under-curve",
    concept: "prob.joint",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "pj-joint",
    prompt:
      "$(X, Y)$ has joint density $f(x, y) = 4xy$ on $[0, 1]^2$, and 0 elsewhere. What is $P(Y < X^2)$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{3}" },
    explanation: "For fixed x, y runs from 0 to x²: ∫ 4xy dy = 2x⁵. Then ∫ 2x⁵ dx from 0 to 1 = 1/3.",
    hints: ["Draw the region under y = x² in the square.", "Integrate over y first, from 0 to x²."],
    check: probpyq("iint(lambda x, y: 4 * x * y, 0, 1, lambda x: 0, lambda x: x * x)"),
  }),
  written({
    id: "joint-code",
    concept: "prob.joint",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pj-joint",
    prompt:
      "A joint mass function is a dictionary from pairs `(x, y)` to `Fraction` chances. Define `marginals(p)`, which returns the marginal mass functions of $X$ and of $Y$ as two dictionaries, and `expect(p, g)`, the expectation of `g(x, y)`.",
    question: {
      kind: "code",
      fileName: "joint.py",
      starterCode: `from fractions import Fraction


def marginals(p):
    return {}, {}


def expect(p, g):
    return 0
`,
      tests: `from fractions import Fraction as F


def table():
    return {(x, y): F(1 + x * y, 9) for x in range(3) for y in range(2)}


def test_the_marginals_add_up():
    px, py = marginals(table())
    expect_equal(px, {0: F(2, 9), 1: F(1, 3), 2: F(4, 9)})
    expect_equal(py, {0: F(1, 3), 1: F(2, 3)})


def test_an_expectation_of_the_pair():
    expect_equal(expect(table(), lambda x, y: x * y), F(8, 9))
    expect_equal(expect(table(), lambda x, y: 1), 1)


def test_values_need_not_be_numbers():
    px, py = marginals({("a", 1): F(1, 2), ("b", 2): F(1, 2)})
    expect_equal(px, {"a": F(1, 2), "b": F(1, 2)})
    expect_equal(py, {1: F(1, 2), 2: F(1, 2)})
`,
    },
    solution: `from fractions import Fraction


def marginals(p):
    px, py = {}, {}
    for (x, y), q in p.items():
        px[x] = px.get(x, Fraction(0)) + q
        py[y] = py.get(y, Fraction(0)) + q
    return px, py


def expect(p, g):
    return sum((g(x, y) * q for (x, y), q in p.items()), Fraction(0))
`,
    hints: [
      "Walk over the cells once, adding each chance to its x and to its y.",
      "E[g(X, Y)] adds g(x, y) times each cell's chance.",
    ],
  }),

  // Conditional laws.
  written({
    id: "cond-table",
    concept: "prob.conditional-distributions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "pj-conditional",
    prompt:
      "$X$ and $Y$ each take the values 0, 1 and 2, with joint mass function $p(x, y) = (x + 2y)/27$. What is $P(X = 2 \\mid Y = 1)$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{4}{9}" },
    wrong: ["\\frac{4}{27}", "\\frac{1}{3}", "\\frac{2}{9}"],
    explanation:
      "The row for y = 1 holds 2, 3 and 4 twenty-sevenths, 9/27 in all. So P(X = 2 | Y = 1) = 4/9. 1/3 is P(Y = 1 | X = 2), the other way round.",
    hints: ["Take the row for y = 1 alone.", "Divide the cell by the row's total."],
    check: probpyq(`(lambda p: p[(2, 1)] / sum(q for (x, y), q in p.items() if y == 1))(${TABLE_27})`),
  }),
  written({
    id: "cond-given-larger",
    concept: "prob.conditional-distributions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "pj-conditional",
    prompt:
      "Two fair dice are thrown. Given that the larger number is 5, what is the chance that the smaller is 5 too?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{9}" },
    wrong: ["\\frac{1}{5}", "\\frac{1}{36}", "\\frac{1}{6}"],
    explanation:
      "The larger is 5 on 9 throws: (5, 5), and both orders of 5 with 1, 2, 3 or 4. Only (5, 5) has the smaller 5 too, so the chance is 1/9.",
    hints: ["List the throws whose larger number is 5.", "The smaller is 5 on just one of them."],
    check: probpyq(
      "prob(lambda a, b: min(a, b) == 5 and max(a, b) == 5, dice()) / prob(lambda a, b: max(a, b) == 5, dice())",
    ),
  }),
  written({
    id: "cond-density-slice",
    concept: "prob.conditional-distributions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "pj-conditional",
    prompt:
      "$(X, Y)$ has density 2 on the triangle $0 \\le y \\le x \\le 1$, and 0 elsewhere. Given $X = 0.8$, what is $P(Y \\le 0.2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["0.2", "0.04", "0.5"],
    explanation:
      "The slice at x = 0.8 is flat from y = 0 to 0.8, so given X = 0.8, Y is uniform on [0, 0.8], and P(Y ≤ 0.2) = 0.2/0.8 = 0.25.",
    hints: ["The conditional density is the slice f(0.8, y), rescaled.", "Here the slice is flat."],
    check: probpy("mass(lambda y: 2, 0, F(1, 5)) / mass(lambda y: 2, 0, F(4, 5))"),
  }),
  written({
    id: "cond-bayes-density",
    concept: "prob.conditional-distributions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "pj-conditional",
    prompt:
      "A coin's chance of heads, $P$, is taken to be uniform on $[0, 1]$. Two tosses both land heads. What is the posterior density of $P$ at $p = \\tfrac12$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{3}{4}" },
    explanation:
      "Given P = p, two heads have chance p². Bayes makes the posterior p² × 1 divided by ∫ t² dt = 1/3, that is 3p², which is 3/4 at p = 1/2.",
    hints: [
      "The likelihood of two heads given P = p is p².",
      "Divide by the integral of the likelihood times the prior.",
    ],
    check: probpyq("(lambda post: post(F(1, 2)))(lambda p: p ** 2 / pint([0, 0, 1], 0, 1))"),
  }),
  written({
    id: "cond-mean-given",
    concept: "prob.conditional-distributions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pj-conditional",
    prompt:
      "$X$ and $Y$ each take the values 0, 1 and 2, with joint mass function $p(x, y) = (x + 2y)/27$. What is the mean of $X$ given $Y = 0$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{5}{3}" },
    explanation:
      "The row for y = 0 holds 0, 1 and 2 twenty-sevenths, so given Y = 0, X is 1 with chance 1/3 and 2 with chance 2/3, with mean 1/3 + 4/3 = 5/3.",
    hints: ["Rescale the row for y = 0 into a mass function.", "Then take its mean."],
    check: probpyq(
      `(lambda p: sum(x * q for (x, y), q in p.items() if y == 0) / sum(q for (x, y), q in p.items() if y == 0))(${TABLE_27})`,
    ),
  }),
  written({
    id: "cond-dice-sum",
    concept: "prob.conditional-distributions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pj-conditional",
    prompt:
      "Two fair dice are thrown. Given that their total is at least 10, what is the chance that the first die shows 6?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{2}" },
    explanation:
      "A total of at least 10 comes from 6 throws: (4, 6), (5, 5), (5, 6), (6, 4), (6, 5), (6, 6). The first die is 6 on 3 of them: 1/2.",
    hints: ["List the throws with a total of 10, 11 or 12.", "They are equally likely."],
    check: probpyq("prob(lambda a, b: a == 6 and a + b >= 10, dice()) / prob(lambda a, b: a + b >= 10, dice())"),
  }),
  written({
    id: "cond-uniform-given",
    concept: "prob.conditional-distributions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pj-conditional",
    prompt:
      "$(X, Y)$ has density 2 on the triangle $0 \\le y \\le x \\le 1$, and 0 elsewhere. What is the mean of $X$ given $Y = 0.4$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.7 },
    explanation:
      "The slice at y = 0.4 is flat for x from 0.4 to 1, so given Y = 0.4, X is uniform on [0.4, 1], with mean 0.7.",
    hints: ["For fixed y, which x are possible?", "The slice of a flat density is flat."],
    check: probpy("mass(lambda x: 2 * x, F(2, 5), 1) / mass(lambda x: 2, F(2, 5), 1)"),
  }),

  // Independent random variables.
  written({
    id: "cond-independent-product",
    concept: "prob.conditional-distributions",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "pj-independence",
    prompt: "$X$ and $Y$ are independent, with $P(X = 1) = 0.3$ and $P(Y = 1) = 0.6$. What is $P(X = 1, Y = 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.18 },
    wrong: ["0.9", "0.3", "0.72"],
    explanation:
      "Independent random variables have a joint law that is the product of the marginals: 0.3 × 0.6 = 0.18. 0.72 is the chance that at least one of them is 1.",
    hints: ["Independence multiplies the chances."],
    check: probpy("F(3, 10) * F(6, 10)"),
  }),
  written({
    id: "cond-indep-var",
    concept: "prob.conditional-distributions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pj-independence",
    prompt:
      "$X$ and $Y$ are independent, with $\\operatorname{Var} X = 2$ and $\\operatorname{Var} Y = 3$. What is $\\operatorname{Var}(2X - Y)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    wrong: ["5", "1", "7"],
    explanation:
      "Independence makes the covariance 0, so Var(2X − Y) = 4 Var X + Var Y = 8 + 3 = 11. The minus sign is squared away.",
    hints: ["Var(aX + bY) = a² Var X + b² Var Y when the covariance is 0.", "(−1)² = 1."],
    check: probpy("2 ** 2 * 2 + (-1) ** 2 * 3"),
  }),
  written({
    id: "cond-indep-expect",
    concept: "prob.conditional-distributions",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pj-independence",
    prompt: "$X$ and $Y$ are independent, with $E[X] = 3$, $E[X^2] = 10$ and $E[Y] = -2$. What is $E[X^2 Y]$?",
    question: { kind: "number" },
    key: { kind: "number", value: -20 },
    wrong: ["-18", "20", "-6"],
    explanation:
      "X² and Y are independent too, so E[X²Y] = E[X²]E[Y] = 10 × (−2) = −20. −18 uses E[X]² = 9 in place of E[X²].",
    hints: ["Functions of independent variables are independent.", "E[g(X)h(Y)] = E[g(X)]E[h(Y)]."],
    check: probpy("10 * (-2)"),
  }),
  written({
    id: "cond-code",
    concept: "prob.conditional-distributions",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pj-independence",
    prompt:
      "A joint mass function is a dictionary from pairs `(x, y)` to `Fraction` chances; a pair left out has chance 0. Define `conditional(p, y)`, the mass function of $X$ given $Y = y$ as a dictionary, and `independent(p)`, which says whether $p(x, y) = p_X(x)\\, p_Y(y)$ for every $x$ and $y$.",
    question: {
      kind: "code",
      fileName: "conditional.py",
      starterCode: `from fractions import Fraction


def conditional(p, y):
    return {}


def independent(p):
    return False
`,
      tests: `from fractions import Fraction as F


def test_a_row_rescaled():
    p = {(x, y): F(1 + x * y, 9) for x in range(3) for y in range(2)}
    expect_equal(conditional(p, 1), {0: F(1, 6), 1: F(1, 3), 2: F(1, 2)})
    expect_equal(conditional(p, 0), {0: F(1, 3), 1: F(1, 3), 2: F(1, 3)})


def test_a_product_table_is_independent():
    px = {0: F(1, 4), 1: F(1, 2), 2: F(1, 4)}
    py = {0: F(1, 5), 1: F(4, 5)}
    expect_equal(independent({(x, y): px[x] * py[y] for x in px for y in py}), True)


def test_a_missing_pair_has_chance_zero():
    # X is the first of two fair coins and Y their total: (0, 2) and (1, 0) cannot happen.
    p = {(0, 0): F(1, 4), (0, 1): F(1, 4), (1, 1): F(1, 4), (1, 2): F(1, 4)}
    expect_equal(independent(p), False)
    expect_equal(conditional(p, 1), {0: F(1, 2), 1: F(1, 2)})
`,
    },
    solution: `from fractions import Fraction


def conditional(p, y):
    row = {x: q for (x, v), q in p.items() if v == y}
    total = sum(row.values(), Fraction(0))
    return {x: q / total for x, q in row.items()}


def independent(p):
    xs = {x for x, _ in p}
    ys = {y for _, y in p}
    px = {x: sum((q for (a, _), q in p.items() if a == x), Fraction(0)) for x in xs}
    py = {y: sum((q for (_, b), q in p.items() if b == y), Fraction(0)) for y in ys}
    return all(p.get((x, y), 0) == px[x] * py[y] for x in xs for y in ys)
`,
    hints: [
      "For the conditional law, keep the cells with that y and divide by their total.",
      "For independence, work out both marginals, then test every pair of values, missing ones included.",
    ],
  }),
  written({
    id: "pj-uniform-disc-prove",
    concept: "prob.conditional-distributions",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "pj-prove",
    ...proof(
      "$(X, Y)$ is uniform on the unit disc $D = \\{(x, y) : x^2 + y^2 \\le 1\\}$: its joint density is $1/\\pi$ on $D$ and 0 outside. Prove that $\\operatorname{Cov}(X, Y) = 0$, but that $X$ and $Y$ are not independent.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses Cov(X, Y) = E[XY] − E[X]E[Y], with expectations as double integrals against the joint density, and independence as P(X ∈ A, Y ∈ B) = P(X ∈ A)P(Y ∈ B) for all A and B.",
            concepts: ["prob.joint", "prob.covariance"],
          },
          {
            criterion: "justified",
            guide:
              "Shows E[X] = 0 and E[XY] = 0 by the symmetry (x, y) ↦ (−x, y), which maps the disc to itself and keeps the density while changing the sign of x and of xy, the integrals being finite as |x| and |xy| are at most 1 on the disc.",
            concepts: ["prob.joint", "mv.double-integrals"],
          },
          {
            criterion: "strategy",
            guide:
              "Disproves independence with one pair of events, such as X > 3/4 and Y > 3/4: both together are impossible, since such a point has x² + y² > 1, while each alone has positive chance, the disc having positive area beyond x = 3/4.",
            concepts: ["prob.conditional-distributions"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the covariance is 0 and yet X and Y are not independent.",
            concepts: ["prob.conditional-distributions"],
          },
        ],
        solution: [
          "The map $(x, y) \\mapsto (-x, y)$ sends $D$ onto itself and leaves the density $1/\\pi$ unchanged, so $(-X, Y)$ has the same joint law as $(X, Y)$.",
          "On $D$, $|x| \\le 1$ and $|xy| \\le 1$, so $E[X]$ and $E[XY]$ are finite. By the symmetry $E[X] = E[-X]$, so $E[X] = 0$; and $E[XY] = E[(-X)Y] = -E[XY]$, so $E[XY] = 0$.",
          "Hence $\\operatorname{Cov}(X, Y) = E[XY] - E[X]E[Y] = 0 - 0 = 0$.",
          "Let $A = \\{X > \\tfrac34\\}$ and $B = \\{Y > \\tfrac34\\}$. A point with $x, y > \\tfrac34$ has $x^2 + y^2 > \\tfrac98 > 1$, so it lies outside $D$, and $P(A \\cap B) = 0$.",
          "But $D$ contains the rectangle $[0.8, 0.9] \\times [-0.1, 0.1]$, as $0.9^2 + 0.1^2 < 1$, so $P(A) \\ge 0.02/\\pi > 0$; by the same argument with the roles of $x$ and $y$ swapped, $P(B) > 0$.",
          "So $P(A \\cap B) = 0 \\ne P(A)P(B)$: $X$ and $Y$ are not independent, although their covariance is 0. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Reflecting x to −x maps the disc to itself and keeps the density, so (−X, Y) has the same law as (X, Y).",
              "Everything is bounded on the disc, so E[X] = E[−X] gives E[X] = 0, and E[XY] = E[−XY] gives E[XY] = 0. So Cov(X, Y) = 0.",
              "If X > 3/4 and Y > 3/4 then x² + y² > 9/8 > 1, outside the disc, so P(X > 3/4, Y > 3/4) = 0.",
              "But the disc has positive area with x > 3/4 (it contains [0.8, 0.9] × [−0.1, 0.1]), so P(X > 3/4) > 0, and likewise P(Y > 3/4) > 0.",
              "The product is positive and the joint chance is 0, so X and Y are not independent.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "positivity asserted",
            answer: [
              "By symmetry in x, E[X] = 0 and E[XY] = 0, as the disc and the density are unchanged when x changes sign. So Cov(X, Y) = 0.",
              "But X > 0.75 and Y > 0.75 cannot both happen, since 0.75² + 0.75² > 1, so P(X > 0.75, Y > 0.75) = 0.",
              "Each of X > 0.75 and Y > 0.75 has positive chance, so the product P(X > 0.75)P(Y > 0.75) is positive and they are dependent.",
            ].join("\n"),
            scores: { definitions: 1, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a product of constants",
            answer: [
              "E[X] = 0 and E[XY] = 0 by symmetry, so Cov(X, Y) = 0.",
              "The density 1/π is (1/√π)(1/√π), a function of x times a function of y.",
              "So X and Y are independent, as well as uncorrelated.",
            ].join("\n"),
            scores: { definitions: 0, justified: 1, strategy: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "the circle for the disc",
            answer: [
              "E[X] = 0 and E[XY] = 0, since the disc is symmetric, so Cov(X, Y) = 0.",
              "The point lies on the circle x² + y² = 1, so Y = ±√(1 − X²).",
              "Y is a function of X up to its sign, so X and Y are dependent.",
            ].join("\n"),
            scores: { definitions: 1, justified: 1, strategy: 0, conclusion: 1 },
            failsAt: 2,
            failure: "equivocation",
          },
        ],
        hints: [
          "For the covariance, use the symmetry that changes the sign of x.",
          "For dependence, find a region near a corner of the square around the disc that the disc misses.",
        ],
      },
    ),
  }),
];
