import "server-only";
import { proof } from "@/content/make";
import { probpy, probpyq } from "@/content/probability";
import { written } from "@/engine/learn/items";

/** The joint mass function (x + 2y)/27 on {0, 1, 2}², in Python. */
const TABLE_27 = "{(x, y): F(x + 2 * y, 27) for x in range(3) for y in range(3)}";

/** The questions written for conditional expectation and the laws of total expectation and variance. */
export const questions = [
  // Conditional expectation.
  written({
    id: "ce-table",
    concept: "prob.conditional-expectation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "pce-conditional",
    prompt:
      "$X$ and $Y$ each take the values 0, 1 and 2, with joint mass function $p(x, y) = (x + 2y)/27$. What is $E[X \\mid Y = 2]$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{17}{15}" },
    wrong: ["1", "\\frac{17}{27}", "\\frac{4}{3}"],
    explanation:
      "The row for y = 2 holds 4, 5 and 6 twenty-sevenths, 15 in all, so given Y = 2, X is 0, 1, 2 with chances 4/15, 5/15, 6/15, and its mean is (5 + 12)/15 = 17/15.",
    hints: ["Rescale the row for y = 2 into a mass function.", "Then take its mean."],
    check: probpyq(
      `(lambda p: sum(x * q for (x, y), q in p.items() if y == 2) / sum(q for (x, y), q in p.items() if y == 2))(${TABLE_27})`,
    ),
  }),
  written({
    id: "ce-sum-half",
    concept: "prob.conditional-expectation",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pce-conditional",
    prompt: "Two fair dice are thrown. Given that their total is 9, what is the expected value of the first die?",
    question: { kind: "number" },
    key: { kind: "number", value: 4.5 },
    wrong: ["3.5", "9", "4"],
    explanation:
      "Given the total, the two dice are interchangeable and their means add up to 9, so each has mean 4.5. 3.5 ignores what the total tells you.",
    hints: ["The two dice play the same part.", "E[D₁ | S] + E[D₂ | S] = S."],
    check: probpy("E(law(lambda a, b: a, [(a, b) for a, b in dice() if a + b == 9]))"),
  }),
  written({
    id: "ce-independent",
    concept: "prob.conditional-expectation",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "pce-conditional",
    prompt: "$X$ and $Y$ are independent, and $E[X] = 5$. What is $E[X \\mid Y = 2]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["10", "2.5", "7"],
    explanation:
      "Independence makes the conditional law of X the same as its law, whatever Y is, so the conditional mean is 5.",
    hints: ["What does knowing Y tell you about an independent X?"],
    check: probpy("E(law(lambda x, y: x, [(x, y) for x in [3, 5, 7] for y in [2, 4] if y == 2]))"),
  }),
  written({
    id: "ce-known-factor",
    concept: "prob.conditional-expectation",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pce-conditional",
    prompt: "$E[X \\mid Y] = 2Y + 1$. What is $E[XY \\mid Y]$ on the event $Y = 3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 21 },
    wrong: ["7", "9", "10"],
    explanation:
      "Y is known given Y, so it comes out: E[XY | Y] = Y E[X | Y] = Y(2Y + 1), which is 3 × 7 = 21 when Y = 3. 7 forgets the factor Y.",
    hints: ["Given Y, the factor Y is a constant.", "E[h(Y) X | Y] = h(Y) E[X | Y]."],
    check: probpy("3 * (2 * 3 + 1)"),
  }),
  written({
    id: "ce-uniform",
    concept: "prob.conditional-expectation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pce-conditional",
    prompt:
      "$Y \\sim \\text{Uniform}(0, 1)$ and, given $Y = y$, $X \\sim \\text{Uniform}(0, y)$. What is $E[X \\mid Y = 0.6]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.3 },
    wrong: ["0.6", "0.5", "0.25"],
    explanation:
      "Given Y = 0.6, X is uniform on [0, 0.6], with mean 0.3. In general E[X | Y] = Y/2. 0.25 is E[X] itself, averaged over Y.",
    hints: ["The mean of a uniform is the midpoint of its interval."],
    check: probpy("mass(lambda x: x / F(3, 5), 0, F(3, 5))"),
  }),
  written({
    id: "ce-given-larger",
    concept: "prob.conditional-expectation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "pce-conditional",
    prompt:
      "Two fair dice are thrown. Given that the larger number is 4, what is the expected value of the first die? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{22}{7}" },
    explanation:
      "The larger is 4 on 7 throws: (1, 4), (2, 4), (3, 4), (4, 1), (4, 2), (4, 3), (4, 4). The first die shows 1, 2, 3, 4, 4, 4, 4 on them, with mean 22/7.",
    hints: ["List the throws whose larger number is 4.", "Average the first die over them."],
    check: probpyq("E(law(lambda a, b: a, [(a, b) for a, b in dice() if max(a, b) == 4]))"),
  }),
  written({
    id: "ce-least-error",
    concept: "prob.conditional-expectation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "pce-conditional",
    prompt:
      "$Y$ is a fair die and, given $Y$, $X$ is equally likely to be each of $0, 1, \\dots, Y$. You predict $X$ by some function of $Y$. What is the least possible mean squared error? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{133}{72}" },
    explanation:
      "The best predictor is E[X | Y], and its mean squared error is E[Var(X | Y)]. Uniform on Y + 1 values has variance ((Y + 1)² − 1)/12 = Y(Y + 2)/12, and E[Y² + 2Y]/12 = (91/6 + 7)/12 = 133/72.",
    hints: [
      "The best predictor is E[X | Y]; its error given Y is the conditional variance.",
      "A uniform choice from n consecutive whole numbers has variance (n² − 1)/12.",
    ],
    check: probpyq("sum(F(1, 6) * Var(law(lambda x: x, list(range(y + 1)))) for y in range(1, 7))"),
  }),
  written({
    id: "ce-density-slice",
    concept: "prob.conditional-expectation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "pce-conditional",
    prompt:
      "$(X, Y)$ has joint density $f(x, y) = x + y$ on $[0, 1]^2$, and 0 elsewhere. What is $E[X \\mid Y = \\tfrac12]$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{7}{12}" },
    explanation:
      "f_Y(1/2) = ∫ (x + 1/2) dx = 1, so the conditional density is x + 1/2 on [0, 1], with mean ∫ x(x + 1/2) dx = 1/3 + 1/4 = 7/12.",
    hints: ["The conditional density is the slice f(x, 1/2), rescaled to area 1.", "Then integrate x against it."],
    check: probpyq("mass(lambda x: x * (x + F(1, 2)), 0, 1) / mass(lambda x: x + F(1, 2), 0, 1)"),
  }),
  written({
    id: "ce-code",
    concept: "prob.conditional-expectation",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pce-conditional",
    prompt:
      "A joint mass function is a dictionary from pairs `(x, y)` to `Fraction` chances. Define `cond_mean(p)`, a dictionary from each value $y$ to $E[X \\mid Y = y]$, and `mse(p, h)`, the mean squared error $E[(X - h(Y))^2]$ of predicting $X$ by `h(y)`.",
    question: {
      kind: "code",
      fileName: "predict.py",
      starterCode: `from fractions import Fraction


def cond_mean(p):
    return {}


def mse(p, h):
    return 0
`,
      tests: `from fractions import Fraction as F


def table():
    return {(x, y): F(1 + x * y, 9) for x in range(3) for y in range(2)}


def test_the_conditional_means():
    expect_equal(cond_mean(table()), {0: F(1), 1: F(4, 3)})


def test_the_error_of_a_constant_guess_is_the_variance():
    p = table()
    mean = sum(x * q for (x, y), q in p.items())
    expect_equal(mse(p, lambda y: mean), F(50, 81))


def test_no_function_of_y_beats_the_conditional_mean():
    p = table()
    g = cond_mean(p)
    best = mse(p, lambda y: g[y])
    for guess in [lambda y: 1, lambda y: 1 + F(y, 2), lambda y: F(9, 8) + F(y, 4), lambda y: 2 * y]:
        expect_equal(mse(p, guess) >= best, True)
`,
    },
    solution: `from fractions import Fraction


def cond_mean(p):
    means = {}
    for y in {y for _, y in p}:
        row = {x: q for (x, v), q in p.items() if v == y}
        total = sum(row.values(), Fraction(0))
        means[y] = sum((x * q for x, q in row.items()), Fraction(0)) / total
    return means


def mse(p, h):
    return sum(((x - h(y)) ** 2 * q for (x, y), q in p.items()), Fraction(0))
`,
    hints: [
      "For each y, keep that row, rescale it, and take its mean.",
      "The mean squared error adds (x − h(y))² times each cell's chance.",
    ],
  }),

  // The tower property and random sums.
  written({
    id: "te-mixture-mean",
    concept: "prob.total-expectation",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "pce-tower",
    prompt:
      "A part comes from factory A with chance 0.3 and from factory B otherwise. Parts from A have mean length 10 cm and parts from B mean length 12 cm. What is the mean length of a part?",
    question: { kind: "number" },
    key: { kind: "number", value: 11.4 },
    wrong: ["11", "10.6", "22"],
    explanation:
      "By the tower property, E[L] = 0.3 × 10 + 0.7 × 12 = 11.4. 11 is the plain average of the two means, which ignores how often each factory is used.",
    hints: ["Average the conditional means, weighted by the chances of each factory."],
    check: probpy("F(3, 10) * 10 + F(7, 10) * 12"),
  }),
  written({
    id: "te-dice-of-dice",
    concept: "prob.total-expectation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pce-tower",
    prompt: "A fair die shows $N$. Then $N$ fair dice are thrown and $X$ is their total. What is $E[X]$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12.25 },
    wrong: ["3.5", "7", "21"],
    explanation: "Given N, the total has mean 3.5N, so E[X] = E[3.5N] = 3.5 × 3.5 = 12.25.",
    hints: ["First find E[X | N].", "Then average over N."],
    check: probpy("sum(F(1, 6) * E(law(lambda *t: sum(t), dice(n))) for n in range(1, 7))"),
  }),
  written({
    id: "te-claims",
    concept: "prob.total-expectation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "pce-tower",
    prompt:
      "An insurer gets $N \\sim \\text{Poisson}(4)$ claims in a day, each for a mean of 250 rupees, independently of $N$ and of each other. What is the expected total claimed in a day?",
    question: { kind: "number" },
    key: { kind: "number", value: 1000 },
    wrong: ["62.5", "254", "250"],
    explanation: "A sum of a random number of terms independent of it has mean E[N]μ = 4 × 250 = 1000 rupees.",
    hints: ["Given N = n, the total has mean 250n.", "E[N] = 4 for a Poisson(4)."],
    check: probpy("sum(pois(4, n) * 250 * n for n in range(200))"),
  }),
  written({
    id: "te-chicks",
    concept: "prob.total-expectation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "pce-tower",
    prompt:
      "A turtle lays $N \\sim \\text{Poisson}(80)$ eggs, and each egg hatches with chance 0.3, independently. What is the expected number that hatch?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    wrong: ["80", "0.3", "56"],
    explanation: "Given N, the hatchlings have mean 0.3N, so the tower property gives 0.3 × 80 = 24.",
    hints: ["Given N = n, the number hatching is Binomial(n, 0.3)."],
    check: probpy("sum(pois(80, n) * n * F(3, 10) for n in range(400))"),
  }),
  written({
    id: "te-variance-split",
    concept: "prob.total-expectation",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "pce-variance",
    prompt:
      "Given $Y$, $X$ has mean $Y$ and variance 4, whatever $Y$ is, and $\\operatorname{Var} Y = 9$. What is $\\operatorname{Var} X$?",
    question: { kind: "number" },
    key: { kind: "number", value: 13 },
    wrong: ["4", "9", "36"],
    explanation: "E[Var(X | Y)] = 4 and Var(E[X | Y]) = Var Y = 9, so by the law of total variance Var X = 13.",
    hints: ["Var X = E[Var(X | Y)] + Var(E[X | Y])."],
    check: probpy("4 + 9"),
  }),
  written({
    id: "te-random-sum-var",
    concept: "prob.total-expectation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "pce-variance",
    prompt:
      "$N \\sim \\text{Poisson}(4)$, and $X_1, X_2, \\dots$ are independent of each other and of $N$, each with mean 2 and variance 3. What is the variance of $S = X_1 + \\dots + X_N$?",
    question: { kind: "number" },
    key: { kind: "number", value: 28 },
    explanation:
      "Var(S | N) = 3N and E[S | N] = 2N, so Var S = E[3N] + Var(2N) = 3 × 4 + 4 × 4 = 28, as a Poisson's variance equals its mean.",
    hints: ["Find Var(S | N) and E[S | N].", "Var(2N) = 4 Var N."],
    check: probpy(
      "sum(pois(4, n) * (3 * n + (2 * n) ** 2) for n in range(200)) - sum(pois(4, n) * 2 * n for n in range(200)) ** 2",
    ),
  }),
  written({
    id: "te-unknown-coin",
    concept: "prob.total-expectation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "pce-variance",
    prompt:
      "A coin's chance of heads, $P$, is uniform on $[0, 1]$. The coin is tossed 10 times and $H$ counts the heads. What is $\\operatorname{Var} H$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "Given P, H is Binomial(10, P): mean 10P, variance 10P(1 − P). E[10P(1 − P)] = 10(1/2 − 1/3) = 5/3 and Var(10P) = 100/12, so Var H = 5/3 + 25/3 = 10, four times the 2.5 of a fair coin.",
    hints: ["Condition on P.", "E[P²] = 1/3 for a uniform P."],
    check: probpy(
      "(lambda d: Var(d))({h: mass(lambda p: math.comb(10, h) * p ** h * (1 - p) ** (10 - h), 0, 1) for h in range(11)})",
    ),
  }),
  written({
    id: "te-two-stage-variance",
    concept: "prob.total-expectation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "pce-variance",
    prompt:
      "$Y \\sim \\text{Uniform}(0, 1)$ and, given $Y = y$, $X \\sim \\text{Uniform}(0, y)$. What is $\\operatorname{Var} X$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{7}{144}" },
    explanation:
      "Given Y, X has mean Y/2 and variance Y²/12. E[Y²/12] = 1/36 and Var(Y/2) = (1/12)/4 = 1/48, so Var X = 1/36 + 1/48 = 7/144.",
    hints: ["A uniform on [0, y] has mean y/2 and variance y²/12.", "Var X = E[Var(X | Y)] + Var(E[X | Y])."],
    // E[X²] and E[X] in two stages, each conditional moment an integral against the density 1/y on [0, y].
    check: probpyq(
      "mass(lambda y: mass(lambda x: x * x / y, 0, y, 4) if y else 0, 0, 1, 4) - mass(lambda y: mass(lambda x: x / y, 0, y, 4) if y else 0, 0, 1, 4) ** 2",
    ),
  }),
  written({
    id: "te-heads-from-die",
    concept: "prob.total-expectation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 150,
    slot: "pce-variance",
    prompt:
      "Roll a fair die; if it shows $n$, toss $n$ fair coins, and let $H$ count their heads. What is $\\operatorname{Var} H$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{77}{48}" },
    explanation:
      "Given N = n, H is Binomial(n, 1/2): mean n/2, variance n/4. E[N/4] = 7/8 and Var(N/2) = (35/12)/4 = 35/48. So Var H = 42/48 + 35/48 = 77/48.",
    hints: ["Condition on the number the die shows.", "A fair die has variance 35/12."],
    check: probpyq("Var({h: sum(F(1, 6) * binom(k, F(1, 2)).get(h, 0) for k in range(1, 7)) for h in range(7)})"),
  }),
  written({
    id: "te-code",
    concept: "prob.total-expectation",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "pce-variance",
    prompt:
      "A mixture is a list of groups `(weight, mean, variance)`, the weights adding up to 1: a value is drawn from a group picked with chance equal to its weight. Define `mixture_mean(groups)` and `mixture_variance(groups)`, using the tower property and the law of total variance.",
    question: {
      kind: "code",
      fileName: "mixture.py",
      starterCode: `def mixture_mean(groups):
    return 0


def mixture_variance(groups):
    return 0
`,
      tests: `from fractions import Fraction as F


def test_two_normals_half_and_half():
    groups = [(F(1, 2), 0, 1), (F(1, 2), 4, 1)]
    expect_equal(mixture_mean(groups), 2)
    expect_equal(mixture_variance(groups), 5)


def test_three_groups():
    groups = [(F(1, 5), 1, 2), (F(1, 2), 3, 0), (F(3, 10), 6, 4)]
    expect_equal(mixture_mean(groups), F(7, 2))
    expect_equal(mixture_variance(groups), F(97, 20))


def test_one_group_is_just_itself():
    expect_equal(mixture_variance([(1, 7, 3)]), 3)
`,
    },
    solution: `def mixture_mean(groups):
    return sum(w * m for w, m, _ in groups)


def mixture_variance(groups):
    mean = mixture_mean(groups)
    within = sum(w * v for w, _, v in groups)
    between = sum(w * (m - mean) ** 2 for w, m, _ in groups)
    return within + between
`,
    hints: [
      "The mean weights each group's mean by its chance.",
      "The variance adds the weighted variances within groups to the weighted spread of the group means about the overall mean.",
    ],
  }),
  written({
    id: "pce-total-variance-prove",
    concept: "prob.total-expectation",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "pce-prove",
    ...proof(
      "$X$ and $Y$ are random variables, and $E[X^2]$ is finite. With $\\operatorname{Var}(X \\mid Y) = E[X^2 \\mid Y] - (E[X \\mid Y])^2$, the variance of the conditional law, prove the law of total variance: $\\operatorname{Var} X = E[\\operatorname{Var}(X \\mid Y)] + \\operatorname{Var}(E[X \\mid Y])$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes each of the two terms with E[X²], E[(E[X | Y])²] and E[X], and adds them, so that the term E[(E[X | Y])²] cancels.",
            concepts: ["prob.total-expectation"],
          },
          {
            criterion: "justified",
            guide:
              "Uses the tower property twice, with the reason each time: E[E[X² | Y]] = E[X²] and E[E[X | Y]] = E[X]; and linearity of expectation to split E[Var(X | Y)].",
            concepts: ["prob.total-expectation", "prob.linearity"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses Var Z = E[Z²] − (E[Z])² for the random variable Z = E[X | Y] and for X itself, and the given definition of Var(X | Y).",
            concepts: ["prob.variance", "prob.conditional-expectation"],
          },
          {
            criterion: "conclusion",
            guide: "Concludes that the two terms add up to E[X²] − (E[X])² = Var X.",
            concepts: ["prob.total-expectation"],
          },
        ],
        solution: [
          "Write $g(Y) = E[X \\mid Y]$.",
          "By the definition and linearity, $E[\\operatorname{Var}(X \\mid Y)] = E\\big[E[X^2 \\mid Y]\\big] - E[g(Y)^2]$, and by the tower property $E\\big[E[X^2 \\mid Y]\\big] = E[X^2]$. So $E[\\operatorname{Var}(X \\mid Y)] = E[X^2] - E[g(Y)^2]$.",
          "By $\\operatorname{Var} Z = E[Z^2] - (E[Z])^2$ with $Z = g(Y)$, $\\operatorname{Var}(g(Y)) = E[g(Y)^2] - (E[g(Y)])^2$, and by the tower property $E[g(Y)] = E[X]$. So $\\operatorname{Var}(E[X \\mid Y]) = E[g(Y)^2] - (E[X])^2$.",
          "Adding, $E[g(Y)^2]$ cancels: $E[\\operatorname{Var}(X \\mid Y)] + \\operatorname{Var}(E[X \\mid Y]) = E[X^2] - (E[X])^2 = \\operatorname{Var} X$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let g(Y) = E[X | Y].",
              "E[Var(X | Y)] = E[E[X² | Y]] − E[g(Y)²] by linearity, and E[E[X² | Y]] = E[X²] by the tower property.",
              "Var(g(Y)) = E[g(Y)²] − (E[g(Y)])², and E[g(Y)] = E[X] by the tower property again.",
              "Adding the two, E[g(Y)²] cancels, leaving E[X²] − (E[X])² = Var X.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the tower property unnamed",
            answer: [
              "E[Var(X | Y)] = E[X²] − E[(E[X | Y])²].",
              "Var(E[X | Y]) = E[(E[X | Y])²] − (E[X])².",
              "Adding them gives E[X²] − (E[X])², which is Var X.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "squares taken through the expectation",
            answer: [
              "E[Var(X | Y)] = E[X²] − E[(E[X | Y])²] by the tower property.",
              "E[(E[X | Y])²] = (E[E[X | Y]])² = (E[X])², so E[Var(X | Y)] = Var X.",
              "And Var(E[X | Y]) = E[(E[X | Y])²] − (E[X])² = 0, so the sum is Var X.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
          {
            label: "the result used to prove itself",
            answer: [
              "The variance splits into the spread within groups and between them, so Var X = E[Var(X | Y)] + Var(E[X | Y]).",
              "Both terms are at least 0, so each is at most Var X.",
              "That is the law of total variance.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 0, conclusion: 0 },
            failsAt: 1,
            failure: "circular-step",
          },
        ],
        hints: [
          "Write both terms using E[X²], E[(E[X | Y])²] and E[X].",
          "The tower property turns E[E[Z | Y]] into E[Z].",
        ],
      },
    ),
  }),
];
