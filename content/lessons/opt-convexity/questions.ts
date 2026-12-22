import "server-only";
import { proof } from "@/content/make";
import { optpy, optpyq, optpyr } from "@/content/optimisation";
import { written } from "@/engine/learn/items";

/** The questions written for Convexity. */
export const questions = [
  // Optimisation problems.
  written({
    id: "pr-value",
    concept: "opt.problems",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "cx-problems",
    prompt: "What is the optimal value of $\\min_x\\, (x - 4)^2 + 7$ over the real numbers?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["4", "23", "0"],
    explanation: "The square is least, 0, at x = 4, so the smallest value is 7. The 4 is the minimiser, not the value.",
    hints: ["When is the square smallest?", "The question asks for the value, not the point."],
    check: optpy("least(lambda x: (x - 4) ** 2 + 7, grid(-10, 10, 200))"),
  }),
  written({
    id: "pr-constrained",
    concept: "opt.problems",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "cx-problems",
    prompt: "Minimise $(x - 3)^2$ subject to $x \\le 1$. What is the optimal value?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["0", "1", "9"],
    explanation:
      "The minimiser without the constraint, 3, is not feasible. On x ≤ 1 the function falls as x rises, so the best point is x = 1, with value 4.",
    hints: ["Is x = 3 feasible?", "The best feasible point is the one nearest 3."],
    check: optpy("least(lambda x: (x - 3) ** 2, grid(-10, 1, 110))"),
  }),
  written({
    id: "pr-turned-round",
    concept: "opt.problems",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "cx-problems",
    prompt: "The largest value of $f$ is 7. What is the smallest value of $2 - f$?",
    question: { kind: "number" },
    key: { kind: "number", value: -5 },
    wrong: ["9", "-9", "5"],
    explanation: "2 − f is smallest where f is largest: 2 − 7 = −5.",
    hints: ["Maximising f is minimising −f.", "Put the largest value of f into 2 − f."],
    check: optpy("least(lambda x: 2 - (7 - (x - 1) ** 2), grid(-5, 5, 10))"),
  }),
  written({
    id: "pr-count",
    concept: "opt.problems",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cx-problems",
    prompt:
      "How many points with whole-number coordinates are feasible for $x \\ge 0$, $y \\ge 0$ and $x + 2y \\le 4$?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    wrong: ["6", "8", "15"],
    explanation:
      "With y = 0, x runs from 0 to 4, five points; with y = 1, from 0 to 2, three; with y = 2, only 0, one. 5 + 3 + 1 = 9.",
    hints: ["Take y = 0, 1, 2 in turn.", "For each y, x runs from 0 to 4 − 2y."],
    check: optpy("sum(1 for x in range(20) for y in range(20) if x + 2 * y <= 4)"),
  }),
  written({
    id: "pr-unattained",
    concept: "opt.problems",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cx-problems",
    prompt: "What is the optimal value of $\\min_x\\, 2 + 3e^{-x}$ over the real numbers, although no $x$ attains it?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["5", "0", "3"],
    explanation:
      "3e^(−x) is always positive and tends to 0 as x grows, so the greatest lower bound is 2, which is never reached.",
    hints: [
      "What happens to the exponential as x grows?",
      "The optimal value is the greatest lower bound, attained or not.",
    ],
    check: optpy("round(2 + 3 * math.exp(-60), 9)"),
  }),
  written({
    id: "pr-line",
    concept: "opt.problems",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cx-problems",
    prompt: "What is the optimal value of minimising $x^2 + y^2$ subject to $x + y = 6$?",
    question: { kind: "number" },
    key: { kind: "number", value: 18 },
    explanation: "By symmetry, or by a Lagrange multiplier, x = y = 3, and the value is 9 + 9 = 18.",
    hints: ["Put y = 6 − x and minimise in x.", "Or: the gradient (2x, 2y) must be parallel to (1, 1)."],
    check: optpy("least(lambda x: x ** 2 + (6 - x) ** 2, grid(-10, 10, 40))"),
  }),
  written({
    id: "pr-programme",
    concept: "opt.problems",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "cx-problems",
    prompt: "What is the largest value of $3x + 2y$ subject to $x + y \\le 4$, $x \\le 3$, $x \\ge 0$ and $y \\ge 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    explanation:
      "A linear objective is best at a corner. The corners are (0, 0), (3, 0), (3, 1) and (0, 4), with values 0, 9, 11 and 8, so the largest is 11, at (3, 1).",
    hints: ["Draw the feasible set and list its corners.", "Work out the objective at each corner."],
    check: optpy("lp([3, 2], [(1, 1, 4), (1, 0, 3), (-1, 0, 0), (0, -1, 0)])"),
  }),
  written({
    id: "pr-distances",
    concept: "opt.problems",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cx-problems",
    prompt: "What is the optimal value of $\\min_x\\, |x - 1| + |x - 4| + |x - 9|$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation:
      "Moving x towards the middle point shortens two distances for each one it lengthens, so x = 4, the median, is best: 3 + 0 + 5 = 8.",
    hints: [
      "Which of the three points is in the middle?",
      "The mean minimises squared distances; something else minimises distances.",
    ],
    check: optpy("least(lambda x: abs(x - 1) + abs(x - 4) + abs(x - 9), grid(-10, 20, 300))"),
  }),
  written({
    id: "pr-code",
    concept: "opt.problems",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cx-problems",
    prompt:
      "Define `best_feasible(points, objective, constraints)`. `constraints` is a list of functions, and a point is feasible when every one of them gives a value of at most 0. Return the first feasible point with the smallest objective, or `None` when no point is feasible.",
    question: {
      kind: "code",
      fileName: "feasible.py",
      starterCode: `def best_feasible(points, objective, constraints):
    return min(points, key=objective)
`,
      tests: `def test_no_constraints():
    expect_equal(best_feasible([4, -2, 1, 3], lambda x: x * x, []), 1)


def test_the_best_point_is_not_feasible():
    expect_equal(best_feasible(range(-5, 6), lambda x: (x - 3) ** 2, [lambda x: x - 1]), 1)


def test_two_constraints_in_the_plane():
    points = [(x, y) for x in range(5) for y in range(5)]
    rules = [lambda p: p[0] + p[1] - 4, lambda p: p[0] - 3]
    expect_equal(best_feasible(points, lambda p: -(3 * p[0] + 2 * p[1]), rules), (3, 1))


def test_on_the_boundary_is_feasible():
    expect_equal(best_feasible([0, 1, 2], lambda x: -x, [lambda x: x - 2]), 2)


def test_nothing_is_feasible():
    expect_equal(best_feasible([1, 2, 3], lambda x: x, [lambda x: x - 2, lambda x: 3 - x]), None)
`,
    },
    solution: `def best_feasible(points, objective, constraints):
    best = None
    for point in points:
        if any(g(point) > 0 for g in constraints):
            continue
        if best is None or objective(point) < objective(best):
            best = point
    return best
`,
    hints: ["Skip a point as soon as one constraint is above 0.", "Keep the best point so far, starting from None."],
  }),

  // Convex sets.
  written({
    id: "cs-point",
    concept: "opt.convex-sets",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "cx-sets",
    prompt: "With $x = (2, 6)$, $y = (6, 2)$ and $t = \\frac14$, what is the first coordinate of $tx + (1 - t)y$?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["3", "4", "8"],
    explanation: "0.25 × 2 + 0.75 × 6 = 0.5 + 4.5 = 5, a quarter of the way from y to x.",
    hints: ["Only the first coordinates matter.", "The weight on y is 1 − t."],
    check: optpy("F(1, 4) * 2 + F(3, 4) * 6"),
  }),
  written({
    id: "cs-which",
    concept: "opt.convex-sets",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cx-sets",
    prompt: "Which of these sets of points $(x, y)$ is convex?",
    question: { kind: "choice", options: ["$x^2 + y^2 = 4$", "$x^2 + y^2 \\ge 4$", "$x^2 + y^2 \\le 4$", "$xy = 0$"] },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "The disc holds every segment between its points. The circle and the outside of the disc lose the midpoint of two opposite points, and the two axes lose the midpoint of (1, 0) and (0, 1).",
    hints: ["Look for two points whose midpoint is missing.", "Try opposite points of the circle."],
  }),
  written({
    id: "cs-which-not",
    concept: "opt.convex-sets",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cx-sets",
    prompt: "Which of these sets of points $(x, y)$ is not convex?",
    question: { kind: "choice", options: ["$y \\le x^2$", "$y \\ge x^2$", "$|x| + |y| \\le 1$", "$x + y = 1$"] },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "The points (−1, 1) and (1, 1) satisfy y ≤ x², but their midpoint (0, 1) does not. The region above the parabola, the diamond and the line hold every segment between their points.",
    hints: ["Sketch each one.", "Take two points of the parabola and look at the segment between them."],
  }),
  written({
    id: "cs-midpoint",
    concept: "opt.convex-sets",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cx-sets",
    prompt:
      "The points $(-1, 0)$ and $(0.6, 0.8)$ lie on the circle $x^2 + y^2 = 1$. What is $x^2 + y^2$ at their midpoint?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["1", "0.5", "0.4"],
    explanation: "The midpoint is (−0.2, 0.4), and 0.04 + 0.16 = 0.2. It is not 1, so the circle is not convex.",
    hints: ["Average each coordinate.", "Then square and add."],
    check: optpy('((F(-1) + F("0.6")) / 2) ** 2 + (F("0.8") / 2) ** 2'),
  }),
  written({
    id: "cs-weights",
    concept: "opt.convex-sets",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "cx-sets",
    prompt: "In a convex combination of three points, two of the weights are 0.45 and 0.2. What is the third?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.35 },
    wrong: ["0.65", "0.25", "0.09"],
    explanation: "The weights of a convex combination add up to 1: 1 − 0.45 − 0.2 = 0.35.",
    hints: ["The weights are at least 0 and have a fixed total.", "They add up to 1."],
    check: optpy('1 - F("0.45") - F("0.2")'),
  }),
  written({
    id: "cs-outside",
    concept: "opt.convex-sets",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cx-sets",
    prompt:
      "Both $-4$ and $6$ satisfy $x^2 \\ge 4$. What fraction of the segment between them does not? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{5}" },
    explanation:
      "The segment from −4 to 6 has length 10, and x² < 4 on the part from −2 to 2, of length 4. So 4/10 = 2/5 of it is outside the set, which is not convex.",
    hints: ["Where on the segment is x² less than 4?", "Divide that length by the segment's."],
    check: optpyq("F(sum(1 for i in range(1000) if (F(-4) + F(i, 100) + F(1, 200)) ** 2 < 4), 1000)"),
  }),
  written({
    id: "cs-hull",
    concept: "opt.convex-sets",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cx-sets",
    prompt: "What is the area of the convex hull of $(0, 0)$, $(6, 0)$, $(0, 4)$ and $(1, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 12 },
    explanation:
      "(1, 1) lies inside the triangle of the other three, as 1/6 + 1/4 < 1, so the hull is that triangle, of area 6 × 4/2 = 12.",
    hints: [
      "Is one of the points inside the triangle of the others?",
      "The hull is the smallest convex set holding all four.",
    ],
    check: optpy(
      "max(abs(det([[a[0] - c[0], a[1] - c[1]], [b_[0] - c[0], b_[1] - c[1]]])) / 2 for a, b_, c in itertools.combinations([(0, 0), (6, 0), (0, 4), (1, 1)], 3))",
    ),
  }),
  written({
    id: "cs-corner-weight",
    concept: "opt.convex-sets",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "cx-sets",
    prompt:
      "$(2, 3)$ is a convex combination of $(0, 0)$, $(6, 0)$ and $(0, 6)$. What is the weight on $(0, 0)$? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{6}" },
    explanation:
      "The first coordinate gives a weight of 2/6 = 1/3 on (6, 0), and the second 3/6 = 1/2 on (0, 6). The weights add up to 1, leaving 1/6 for (0, 0).",
    hints: ["Each coordinate fixes one weight.", "Then use that the weights add up to 1."],
    check: optpyq("solve([[1, 1, 1], [0, 6, 0], [0, 0, 6]], [1, 2, 3])[0]"),
  }),
  written({
    id: "cvx-sets-prove",
    concept: "opt.convex-sets",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cx-prove",
    ...proof(
      "Let $C \\subseteq \\mathbb{R}^m$ be convex, $A$ an $m \\times n$ matrix and $b \\in \\mathbb{R}^m$. Prove that $D = \\{x \\in \\mathbb{R}^n : Ax + b \\in C\\}$ is convex. Then show with an example that $\\{x \\in \\mathbb{R} : x^2 \\in C\\}$ need not be convex for a convex $C \\subseteq \\mathbb{R}$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Takes two arbitrary points of D and a t in [0, 1], and shows that their combination is in D by working out A(tx + (1 − t)y) + b.",
            concepts: ["opt.convex-sets"],
          },
          {
            criterion: "justified",
            guide:
              "Uses linearity of A and b = tb + (1 − t)b to get t(Ax + b) + (1 − t)(Ay + b), and the convexity of C to conclude that this lies in C.",
            concepts: ["opt.convex-sets", "la.matrix-vector"],
          },
          {
            criterion: "definitions",
            guide:
              "Uses the definition of a convex set for all pairs and all t in [0, 1], not only midpoints or one pair.",
            concepts: ["opt.convex-sets"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that D is convex, and gives a convex C, such as [1, ∞) or [1, 4], with two points whose segment leaves the set, such as −1 and 1.",
            concepts: ["opt.convex-sets"],
          },
        ],
        solution: [
          "Let $x, y \\in D$ and $0 \\le t \\le 1$, so that $Ax + b \\in C$ and $Ay + b \\in C$.",
          "Since $b = tb + (1 - t)b$ and $A$ is linear, $A(tx + (1 - t)y) + b = t(Ax + b) + (1 - t)(Ay + b)$.",
          "The right side is a convex combination of two points of the convex set $C$, so it is in $C$. Hence $tx + (1 - t)y \\in D$, and as $x$, $y$ and $t$ were arbitrary, $D$ is convex.",
          "For the example, let $C = [1, \\infty)$, an interval and so convex. Then $\\{x : x^2 \\in C\\}$ holds $-1$ and $1$ but not their midpoint 0, so it is not convex: squaring is not affine. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Take x, y in D and t in [0, 1]. Then Ax + b and Ay + b are in C.",
              "A(tx + (1 − t)y) + b = tAx + (1 − t)Ay + tb + (1 − t)b = t(Ax + b) + (1 − t)(Ay + b).",
              "This is in C because C is convex, so tx + (1 − t)y is in D. So D is convex.",
              "Example: C = [1, ∞) is convex, but {x : x² ≥ 1} contains −1 and 1 and not 0.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "no example given",
            answer: [
              "Let x, y be in D, t between 0 and 1.",
              "A(tx + (1 − t)y) + b = t(Ax + b) + (1 − t)(Ay + b), which is in C by convexity of C.",
              "So D is convex. For x² it can fail because x² is not linear.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "the shift dropped",
            answer: [
              "Let x, y be in D, so Ax and Ay are in C.",
              "A(tx + (1 − t)y) = tAx + (1 − t)Ay is in C, so D is convex.",
              "x² ∈ [1, ∞) is not convex as −1 and 1 work but 0 does not.",
            ].join("\n"),
            scores: { strategy: 1, justified: 0, definitions: 1, conclusion: 2 },
            failsAt: 1,
            failure: "unjustified-step",
          },
          {
            label: "midpoints of one pair",
            answer: [
              "Take C the unit disc and A the identity, b = 0. Then D = C is convex.",
              "Since any A only stretches the disc, D is always convex.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 0, conclusion: 0 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Start from two points of D and write down what that says about Ax + b and Ay + b.",
          "Split b into tb + (1 − t)b.",
        ],
      },
    ),
  }),

  // Convex functions.
  written({
    id: "cf-bound",
    concept: "opt.convex-functions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cx-functions",
    prompt: "$f$ is convex, with $f(0) = 2$ and $f(4) = 10$. What is the largest that $f(1)$ can be?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "6", "8"],
    explanation: "The graph lies on or below the chord from (0, 2) to (4, 10), whose height at x = 1 is 2 + 8/4 = 4.",
    hints: ["The graph lies under its chords.", "How high is the chord at x = 1?"],
    check: optpy("F(3, 4) * 2 + F(1, 4) * 10"),
  }),
  written({
    id: "cf-jensen",
    concept: "opt.convex-functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cx-functions",
    prompt: "$X$ is 0 or 4, each with probability $\\frac12$, and $f(x) = x^2$. What is $E[f(X)] - f(E[X])$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["8", "0", "2"],
    explanation:
      "E[X²] = (0 + 16)/2 = 8 and E[X]² = 2² = 4, so the gap is 4, the variance of X. Jensen says it is never negative.",
    hints: ["Work out E[X²] and E[X] apart.", "Jensen says the first is at least the square of the second."],
    check: optpy("(lambda d: E(d, lambda v: v * v) - E(d) ** 2)({0: F(1, 2), 4: F(1, 2)})"),
  }),
  written({
    id: "cf-which-not",
    concept: "opt.convex-functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cx-functions",
    prompt: "Which of these is not a convex function on all the real numbers?",
    question: { kind: "choice", options: ["$|x - 2|$", "$x^2 - 3x$", "$e^{-x}$", "$x^3$"] },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "x³ has second derivative 6x, negative for x < 0, where the graph bends down and its chords lie below it. The other three are convex.",
    hints: ["Which of them bends down somewhere?", "Look at each one for negative x."],
  }),
  written({
    id: "cf-sublevel",
    concept: "opt.convex-functions",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cx-functions",
    prompt:
      "$f$ is convex, with $f(-1) \\le 3$ and $f(5) \\le 3$. For how many whole numbers $x$ must $f(x) \\le 3$ hold, going by this alone?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["2", "6", "5"],
    explanation:
      "The set where f ≤ 3 is convex, so it holds the whole segment from −1 to 5: the whole numbers −1, 0, 1, 2, 3, 4 and 5, which is 7 of them.",
    hints: [
      "A sublevel set of a convex function is convex.",
      "Count the whole numbers from −1 to 5, both ends included.",
    ],
    check: optpy("len([x for x in range(-50, 50) if (x + 1) * (x - 5) <= 0])"),
  }),
  written({
    id: "cf-flat",
    concept: "opt.convex-functions",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "cx-functions",
    prompt: "The smallest value of a convex function is 3, taken at both $x = 2$ and $x = 6$. What is $f(5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["5", "4", "0"],
    explanation:
      "f(5) is at most 3, as 5 lies between 2 and 6, and at least 3, the smallest value. So it is 3: the minimisers of a convex function form a convex set.",
    hints: [
      "5 is between the two minimisers.",
      "Bound f(5) from above by the chord and from below by the smallest value.",
    ],
    check: optpy("least(lambda x: max(3, 3 + 2 - x, 3 + x - 6), [F(5)])"),
  }),
  written({
    id: "cf-gap",
    concept: "opt.convex-functions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cx-functions",
    prompt: "How far above the graph of $f(x) = x^2$ is its chord from $x = 1$ to $x = 5$, at $x = 2$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The chord runs from (1, 1) to (5, 25) with slope 6, so its height at x = 2 is 7, against f(2) = 4: the gap is 3.",
    hints: ["Find the chord's height at x = 2.", "Its slope is (25 − 1)/(5 − 1)."],
    check: optpy("F(3, 4) * 1 + F(1, 4) * 25 - 2 ** 2"),
  }),
  written({
    id: "cf-root",
    concept: "opt.convex-functions",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "cx-functions",
    prompt:
      "$X$ is 1 or 9, each with probability $\\frac12$. By how much does $\\sqrt{E[X]}$ exceed $E[\\sqrt X]$, to three decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.236, tolerance: 0.0005 },
    explanation:
      "E[X] = 5, so √E[X] ≈ 2.236, while E[√X] = (1 + 3)/2 = 2. The root is concave, so Jensen's inequality turns round, and the difference is 0.236.",
    hints: ["Work out each side apart.", "√5 ≈ 2.236."],
    check: optpyr("math.sqrt(5) - (math.sqrt(1) + math.sqrt(9)) / 2", 3),
  }),
  written({
    id: "cf-beyond",
    concept: "opt.convex-functions",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "cx-functions",
    prompt: "$f$ is convex, with $f(0) = 1$ and $f(2) = 2$. What is the smallest that $f(6)$ can be?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "2 lies between 0 and 6, a third of the way, so f(2) ≤ (2/3)f(0) + (1/3)f(6). That is 2 ≤ 2/3 + f(6)/3, so f(6) ≥ 4: beyond two points a convex graph stays above the line through them.",
    hints: ["2 lies between 0 and 6: which chord must it be under?", "Write 2 = (2/3) × 0 + (1/3) × 6."],
    check: optpy("(2 - F(2, 3) * 1) / F(1, 3)"),
  }),
  written({
    id: "cf-prove",
    concept: "opt.convex-functions",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cx-prove",
    ...proof(
      "Let $f$ be convex on a convex set $C$, and let $M$ be the set of its minimisers on $C$. Prove that $M$ is a convex set. Then prove that if $f$ is strictly convex, $M$ has at most one point.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Uses the definitions exactly: a minimiser has f(x) ≤ f(z) for every z in C, convexity for all t in [0, 1], and strictness for x ≠ y and 0 < t < 1.",
            concepts: ["opt.convex-functions"],
          },
          {
            criterion: "strategy",
            guide:
              "Takes two minimisers with common value p and bounds f at a point between them by the chord; for strictness, takes two different minimisers and looks for a contradiction at a point between them.",
            concepts: ["opt.convex-functions"],
          },
          {
            criterion: "justified",
            guide:
              "f(tx + (1 − t)y) ≤ tp + (1 − t)p = p, and also ≥ p as p is the smallest value and the point is in C; so equality holds. For strict convexity the first inequality is strict, giving a value below p.",
            concepts: ["opt.convex-functions", "opt.convex-sets"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that the whole segment is in M, so M is convex, the empty case included or evident, and that a strictly convex function has at most one minimiser.",
            concepts: ["opt.convex-functions"],
          },
        ],
        solution: [
          "If $M$ is empty it is convex. Otherwise let $x, y \\in M$, so $f(x) = f(y) = p$, the smallest value of $f$ on $C$, and let $0 \\le t \\le 1$.",
          "The point $z = tx + (1 - t)y$ is in $C$, as $C$ is convex, and by convexity of $f$, $f(z) \\le t f(x) + (1 - t) f(y) = p$.",
          "But $p$ is the smallest value, so $f(z) \\ge p$. Hence $f(z) = p$ and $z \\in M$, so $M$ is convex.",
          "Now let $f$ be strictly convex, and suppose $x \\ne y$ are both in $M$. With $t = \\frac12$, $f\\left(\\frac{x + y}{2}\\right) < \\frac12 p + \\frac12 p = p$ at a point of $C$, which contradicts that $p$ is the smallest value.",
          "So $M$ has at most one point. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Let x and y be minimisers with value p, and 0 ≤ t ≤ 1. If there are none, M is empty and convex.",
              "z = tx + (1 − t)y is in C and f(z) ≤ tp + (1 − t)p = p.",
              "Since p is the least value, f(z) ≥ p, so f(z) = p and z is a minimiser. M is convex.",
              "If f is strictly convex and x ≠ y are both minimisers, their midpoint is in C and has f < p, a contradiction.",
              "So there is at most one minimiser.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "equality not argued",
            answer: [
              "Let x, y be in M with value p.",
              "By convexity f(tx + (1 − t)y) ≤ p, so the point is a minimiser and M is convex.",
              "With strict convexity f at the midpoint is less than p, which is impossible. So one minimiser at most.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "uses a derivative",
            answer: [
              "At a minimiser f' = 0, and a convex function has f'' ≥ 0.",
              "So f' is increasing and can be 0 at only one point.",
              "So M has one point, and one point is convex.",
            ].join("\n"),
            scores: { definitions: 0, strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Call the smallest value p. What does convexity say at a point between two minimisers?",
          "For the second part, suppose there were two and look at their midpoint.",
        ],
      },
    ),
  }),

  // Tests for convexity.
  written({
    id: "ct-tangent",
    concept: "opt.convexity-tests",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cx-tests",
    prompt:
      "$f$ is convex and differentiable, with $f(2) = 3$ and $f'(2) = -1$. What is the smallest that $f(5)$ can be?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["3", "6", "-1"],
    explanation: "The graph lies on or above its tangent at 2, whose height at 5 is 3 − 1 × 3 = 0.",
    hints: ["A convex graph lies above its tangents.", "How high is the tangent at 2 when x = 5?"],
    check: optpy("3 + (-1) * (5 - 2)"),
  }),
  written({
    id: "ct-cross",
    concept: "opt.convexity-tests",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "cx-tests",
    prompt: "What is the largest $c$ for which $f(x, y) = x^2 + cxy + 4y^2$ is convex?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "16", "8"],
    explanation:
      "The Hessian has diagonal 2 and 8 and off-diagonal c. It is positive semidefinite when 16 − c² ≥ 0, so c is at most 4.",
    hints: ["Write down the Hessian.", "Its determinant must not be negative."],
    check: optpy("max(F(c, 10) for c in range(0, 200) if det([[2, F(c, 10)], [F(c, 10), 8]]) >= 0)"),
  }),
  written({
    id: "ct-operation",
    concept: "opt.convexity-tests",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cx-tests",
    prompt: "$f$ and $g$ are convex. Which of these need not be convex?",
    question: { kind: "choice", options: ["$3f + g$", "$\\min(f, g)$", "$\\max(f, g)$", "$f(2x + 1)$"] },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "The smaller of x² and (x − 4)² has two separate minima, so it is not convex. Sums with positive weights, maximums and affine changes of variable all keep convexity.",
    hints: ["Try two parabolas side by side.", "Three of these are operations that keep convexity."],
  }),
  written({
    id: "ct-critical",
    concept: "opt.convexity-tests",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "cx-tests",
    prompt:
      "$f$ is convex on the plane, with $\\nabla f(1, 2) = (0, 0)$ and $f(1, 2) = 4$. What is the smallest value of $f$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["0", "1", "2"],
    explanation: "By the first-order test f(y) ≥ f(1, 2) + 0 for every y, so 4 is the global minimum.",
    hints: ["What does the tangent plane look like at this point?", "The graph lies above it everywhere."],
    check: optpy("least(lambda t: 4 + t * t, grid(-3, 3, 6))"),
  }),
  written({
    id: "ct-logistic",
    concept: "opt.convexity-tests",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "cx-tests",
    prompt: "What is the second derivative of $\\log(1 + e^{x})$ at $x = 0$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["0.5", "1", "0"],
    explanation:
      "The first derivative is e^x/(1 + e^x), the sigmoid σ(x), whose derivative is σ(x)(1 − σ(x)). At 0 that is 0.5 × 0.5 = 0.25, and it is positive everywhere, so the function is convex.",
    hints: ["The first derivative is the sigmoid.", "The sigmoid's derivative is σ(1 − σ)."],
    check: optpy("round(hess(lambda x: math.log(1 + math.exp(x)), [0.0])[0][0], 6)"),
  }),
  written({
    id: "ct-smallest-a",
    concept: "opt.convexity-tests",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "cx-tests",
    prompt: "What is the smallest $a$ for which $f(x, y) = ax^2 + 6xy + 3y^2$ is convex?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The Hessian has diagonal 2a and 6 and off-diagonal 6. Positive semidefinite needs 12a − 36 ≥ 0, so a ≥ 3, and then the diagonal is positive too.",
    hints: ["Write down the Hessian in terms of a.", "Its determinant must be at least 0."],
    check: optpy("min(F(a, 10) for a in range(0, 100) if det([[2 * F(a, 10), 6], [6, 6]]) >= 0)"),
  }),
  written({
    id: "ct-quartic",
    concept: "opt.convexity-tests",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cx-tests",
    prompt: "What is the smallest $b \\ge 0$ for which $f(x) = x^4 - 24x^2$ is convex on $[b, \\infty)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation: "f″(x) = 12x² − 48, which is at least 0 for x ≥ 0 exactly when x ≥ 2.",
    hints: ["Work out the second derivative.", "Where does it change sign?"],
    check: optpy(
      "min(F(b, 100) for b in range(0, 500) if d(lambda x: d(lambda y: y ** 4 - 24 * y ** 2, [x], 0), [F(b, 100)], 0) >= 0)",
    ),
  }),
  written({
    id: "ct-two-tangents",
    concept: "opt.convexity-tests",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "cx-tests",
    prompt:
      "$f$ is convex and differentiable, with $f(0) = 4$, $f'(0) = -2$, $f(5) = 1$ and $f'(5) = 1$. What is the best lower bound on the smallest value of $f$ that the two tangents give? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "-\\frac{4}{3}" },
    explanation:
      "f(x) is at least 4 − 2x and at least 1 + (x − 5) = x − 4, so at least the larger of the two, which is least where they meet: 4 − 2x = x − 4 at x = 8/3, with height −4/3.",
    hints: ["Write down both tangents.", "The larger of the two is smallest where they cross."],
    check: optpyq("least(lambda x: max(4 - 2 * x, x - 4), grid(0, 6, 18))"),
  }),
  written({
    id: "ct-code",
    concept: "opt.convexity-tests",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cx-tests",
    prompt:
      "Points on a graph can show that a function is not convex. Define `passes_chords(xs, ys)`, for at least two points with the `xs` in increasing order: `True` if every point lies on or below the chord joining any point before it to any point after it, and `False` otherwise. Use whole-number or exact comparisons, never a rounded slope.",
    question: {
      kind: "code",
      fileName: "chords.py",
      starterCode: `def passes_chords(xs, ys):
    return True
`,
      tests: `def test_a_parabola():
    expect_equal(passes_chords([-2, -1, 0, 1, 3], [4, 1, 0, 1, 9]), True)


def test_a_cubic_bends_down():
    expect_equal(passes_chords([-2, -1, 0, 1, 2], [-8, -1, 0, 1, 8]), False)


def test_a_straight_line():
    expect_equal(passes_chords([0, 1, 5], [1, 3, 11]), True)


def test_a_corner():
    expect_equal(passes_chords([-3, 0, 1, 4], [3, 0, 1, 4]), True)


def test_a_bump_in_the_middle():
    expect_equal(passes_chords([0, 1, 2, 3], [0, 0, 1, 1]), False)


def test_uneven_gaps():
    expect_equal(passes_chords([0, 1, 10], [0, 1, 9]), False)


def test_two_points():
    expect_equal(passes_chords([0, 1], [5, -5]), True)
`,
    },
    solution: `def passes_chords(xs, ys):
    for i in range(1, len(xs) - 1):
        left = (ys[i] - ys[i - 1]) * (xs[i + 1] - xs[i])
        right = (ys[i + 1] - ys[i]) * (xs[i] - xs[i - 1])
        if left > right:
            return False
    return True
`,
    hints: [
      "It is enough to look at neighbours: the slopes from point to point must never fall.",
      "Compare two slopes without dividing, by multiplying across: the gaps in x are positive.",
    ],
  }),
  written({
    id: "cvx-tests-prove",
    concept: "opt.convexity-tests",
    mode: "reasoning",
    difficulty: 1,
    slot: "cx-prove",
    ...proof(
      "Let $f$ and $g$ be convex on $\\mathbb{R}^n$. Prove that $h(x) = \\max(f(x), g(x))$ is convex. Deduce that the hinge loss $\\max(0,\\ 1 - y\\,a^{\\mathsf T}w)$, with $a \\in \\mathbb{R}^n$ and $y = \\pm 1$ fixed, is a convex function of $w$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Bounds f and g apart at tx + (1 − t)y, and then takes the larger, rather than splitting into cases by which function is larger where.",
            concepts: ["opt.convexity-tests"],
          },
          {
            criterion: "justified",
            guide:
              "f(tx + (1 − t)y) ≤ tf(x) + (1 − t)f(y) ≤ th(x) + (1 − t)h(y), using t ≥ 0 and 1 − t ≥ 0, and the same for g; so the larger of the two is at most th(x) + (1 − t)h(y).",
            concepts: ["opt.convexity-tests", "opt.convex-functions"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that h is convex, and that the hinge loss is a maximum of the constant 0 and an affine function of w, both convex.",
            concepts: ["opt.convexity-tests"],
          },
        ],
        solution: [
          "Let $x, y \\in \\mathbb{R}^n$, $0 \\le t \\le 1$ and $z = tx + (1 - t)y$.",
          "Since $f$ is convex and $f \\le h$, with $t$ and $1 - t$ at least 0, $f(z) \\le tf(x) + (1 - t)f(y) \\le th(x) + (1 - t)h(y)$.",
          "In the same way $g(z) \\le th(x) + (1 - t)h(y)$. So $h(z)$, which is one of $f(z)$ and $g(z)$, is at most $th(x) + (1 - t)h(y)$, and $h$ is convex.",
          "For the hinge loss, the constant 0 is convex, and $1 - y\\,a^{\\mathsf T}w$ is affine in $w$, so its chords lie on its graph and it is convex. Their maximum is convex by the first part. $\\blacksquare$",
        ].join("\n"),
        alternatives: [
          "The epigraph of max(f, g) is the intersection of the epigraphs of f and g, and a function is convex exactly when its epigraph is a convex set.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "Let z = tx + (1 − t)y with 0 ≤ t ≤ 1.",
              "f(z) ≤ tf(x) + (1 − t)f(y) ≤ th(x) + (1 − t)h(y), since f ≤ h and the weights are not negative.",
              "The same holds for g, so h(z) = max(f(z), g(z)) ≤ th(x) + (1 − t)h(y). So h is convex.",
              "0 is convex and 1 − y aᵀw is affine in w, so convex; the hinge loss is their maximum, so it is convex.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by the epigraph",
            answer: [
              "The region on or above the graph of h is where a point is above both graphs, so it is the intersection of the regions above f and above g.",
              "Both are convex sets as f and g are convex, and an intersection of convex sets is convex, so h is convex.",
              "The hinge loss is a max of two affine functions, so it is convex.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "affine not mentioned",
            answer: [
              "f(z) ≤ tf(x) + (1 − t)f(y) and g(z) ≤ tg(x) + (1 − t)g(y).",
              "Taking the maximum of each side, h(z) ≤ th(x) + (1 − t)h(y).",
              "So the hinge loss is convex too.",
            ].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "adds the maxima the wrong way",
            answer: [
              "If f ≥ g at x and at y, then h = f there and h is convex.",
              "If not, h = g, which is convex as well.",
              "So h is convex in every case, and the hinge loss is convex.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "missing-case",
          },
        ],
        hints: [
          "Bound f at the point between, and bound g there, by the same number.",
          "f(x) ≤ h(x) and g(x) ≤ h(x) at every x.",
        ],
      },
    ),
  }),
];
