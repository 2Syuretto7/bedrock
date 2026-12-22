import "server-only";
import { proof } from "@/content/make";
import { optpy, optpyq } from "@/content/optimisation";
import { written } from "@/engine/learn/items";

/** The questions written for Non-convex landscapes. */
export const questions = [
  // Saddle points.
  written({
    id: "sdl-kind",
    concept: "opt.saddle-points",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "nc-saddles",
    prompt:
      "At a point where the gradient is 0, the Hessian's eigenvalues are 40, 3, 0.5 and −0.02. What is the point?",
    question: {
      kind: "choice",
      options: ["A local minimum", "A saddle point", "A local maximum", "The global minimum"],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "One negative eigenvalue, however small, gives a direction in which f falls, and the positive ones give directions in which it rises. That is a saddle.",
    hints: ["Look at the signs, not the sizes.", "Is there a direction in which f falls?"],
  }),
  written({
    id: "sdl-growth",
    concept: "opt.saddle-points",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "nc-saddles",
    prompt:
      "Near a saddle, a direction has curvature $\\lambda = -2$. By what factor does a step of descent with $\\eta = 0.1$ multiply the distance along it?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.2 },
    wrong: ["0.8", "0.2", "1.1"],
    explanation: "The factor is 1 − ηλ = 1 + 0.2 = 1.2, so the distance grows.",
    hints: ["The factor is 1 − ηλ.", "Mind the sign of λ."],
    check: optpy('gd(lambda x: -x * x, [1], "0.1")[0]'),
  }),
  written({
    id: "sdl-coins",
    concept: "opt.saddle-points",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "nc-saddles",
    prompt:
      "Suppose each of 10 eigenvalues at a critical point were positive with chance $\\frac12$, independently. One in how many such points would be a minimum?",
    question: { kind: "number" },
    key: { kind: "number", value: 1024 },
    wrong: ["20", "100", "512"],
    explanation: "All 10 must be positive, which has chance 1/2¹⁰ = 1/1024.",
    hints: ["What must be true of every eigenvalue at a minimum?", "Multiply the chances."],
    check: optpy("sum(1 for _ in itertools.product([1, -1], repeat=10))"),
  }),
  written({
    id: "sdl-slope",
    concept: "opt.saddle-points",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "nc-saddles",
    prompt: "$f(a, b) = \\frac12(ab - 1)^2$. What is $\\frac{\\partial f}{\\partial a}$ at $(2, 3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    wrong: ["10", "5", "12.5"],
    explanation: "∂f/∂a = b(ab − 1) = 3 × 5 = 15.",
    hints: ["Use the chain rule: ab − 1 times its derivative in a.", "The derivative of ab in a is b."],
    check: optpy("round(grad(lambda a, b: (a * b - 1) ** 2 / 2, [2, 3])[0], 6)"),
  }),
  written({
    id: "sdl-stuck",
    concept: "opt.saddle-points",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "nc-saddles",
    prompt:
      "Descent on $\\frac12(ab - 1)^2$ starts at exactly $(0, 0)$ with $\\eta = 0.5$. What is the loss after 1000 steps?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["0", "0.25", "1"],
    explanation: "The gradient at (0, 0) is (0, 0), so the point never moves, and the loss stays at ½(0 − 1)² = 0.5.",
    hints: ["Work out the gradient at the start.", "Does the point ever move?"],
    check: optpy('(lambda p: (p[0] * p[1] - 1) ** 2 / 2)(gd(lambda a, b: (a * b - 1) ** 2 / 2, [0, 0], "0.5", 5))'),
  }),
  written({
    id: "sdl-escape",
    concept: "opt.saddle-points",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 85,
    slot: "nc-saddles",
    prompt:
      "Descent with $\\eta = 1$ starts at a distance 0.001 along a direction with $\\lambda = -1$, on a quadratic. After how many steps is the distance first at least 1?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation: "Each step doubles the distance. 2⁹ × 0.001 = 0.512 and 2¹⁰ × 0.001 = 1.024, so 10.",
    hints: ["By what factor does each step multiply the distance?", "How many of those make 1000?"],
    check: optpy("next(k for k in range(99) if F(1, 1000) * (1 + 1) ** k >= 1)"),
  }),
  written({
    id: "sdl-determinant",
    concept: "opt.saddle-points",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "nc-saddles",
    prompt:
      "$f(a, b) = \\frac12(ab - 1)^2$ has $f_{aa} = b^2$, $f_{bb} = a^2$ and $f_{ab} = 2ab - 1$. What is the determinant of its Hessian at $(2, 1)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -5 },
    explanation:
      "1 × 4 − 3² = −5. A negative determinant means one positive and one negative eigenvalue: f is not convex, even away from the saddle.",
    hints: [
      "Put the point into the three second derivatives.",
      "The determinant is f_aa f_bb less the square of f_ab.",
    ],
    check: optpy("round(float(det(hess(lambda a, b: (a * b - 1) ** 2 / 2, [2, 1]))), 5)"),
  }),
  written({
    id: "sdl-one-step",
    concept: "opt.saddle-points",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "nc-saddles",
    prompt:
      "Take one step of descent on $\\frac12(ab - 1)^2$ with $\\eta = 0.2$ from $(a, b) = (1, 0.5)$. What is the new $b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    explanation: "ab − 1 = −0.5, so ∂f/∂b = a(ab − 1) = −0.5, and b = 0.5 + 0.2 × 0.5 = 0.6.",
    hints: ["Work out ab − 1 first.", "∂f/∂b is a times that."],
    check: optpy('round(gd(lambda a, b: (a * b - 1) ** 2 / 2, [1, F(1, 2)], "0.2")[1], 6)'),
  }),
  written({
    id: "sdl-prove",
    concept: "opt.saddle-points",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "nc-prove",
    ...proof(
      "Let $f(a, b) = \\frac12(ab - 1)^2$, with $\\nabla f(a, b) = \\big(b(ab - 1),\\ a(ab - 1)\\big)$. Prove that every critical point of $f$ is either a global minimum or the point $(0, 0)$, and that $(0, 0)$ is a saddle: every disc around it holds points with a larger value of $f$ and points with a smaller one.",
      {
        rubric: [
          {
            criterion: "cases",
            guide:
              "Splits on whether ab = 1. If ab ≠ 1 then both b = 0 and a = 0. If ab = 1 then f = 0, its least possible value.",
            concepts: ["opt.saddle-points"],
          },
          {
            criterion: "justified",
            guide:
              "f ≥ 0 because it is a square, so points with f = 0 are global minima. Dividing by ab − 1 is allowed only when it is not 0.",
            concepts: ["opt.saddle-points", "opt.problems"],
          },
          {
            criterion: "strategy",
            guide: "Finds explicit points near (0, 0), such as (t, t) and (t, −t), with values on either side of ½.",
            concepts: ["mv.critical-points"],
          },
          {
            criterion: "conclusion",
            guide: "Shows that f(t, t) < ½ < f(t, −t) for small t > 0, within any disc.",
            concepts: ["opt.saddle-points"],
          },
        ],
        solution: [
          "Let $(a, b)$ be a critical point, so $b(ab - 1) = 0$ and $a(ab - 1) = 0$.",
          "If $ab = 1$, then $f(a, b) = 0$. As $f$ is half a square, $f \\ge 0$ everywhere, so the point is a global minimum.",
          "If $ab \\ne 1$, divide both equations by $ab - 1 \\ne 0$: $b = 0$ and $a = 0$. So the point is $(0, 0)$, where $f = \\frac12$.",
          "Take $0 < t < 1$. Then $f(t, t) = \\frac12(t^2 - 1)^2 = \\frac12(1 - t^2)^2 < \\frac12$, as $0 < 1 - t^2 < 1$, and $f(t, -t) = \\frac12(-t^2 - 1)^2 = \\frac12(1 + t^2)^2 > \\frac12$.",
          "Both points are at a distance $\\sqrt2\\,t$ from $(0, 0)$, which is as small as we like. So every disc around $(0, 0)$ holds both kinds, and it is a saddle. $\\blacksquare$",
        ].join("\n"),
        alternatives: [
          "The Hessian at (0, 0) has eigenvalues 1 and −1, so by the second derivative test it is a saddle.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "Suppose b(ab − 1) = 0 and a(ab − 1) = 0.",
              "Case ab = 1: f = 0, and f ≥ 0 always because it is a square over 2, so this is a global minimum.",
              "Case ab ≠ 1: then b = 0 and a = 0, so the point is (0, 0).",
              "For 0 < t < 1, f(t, t) = ½(1 − t²)² < ½ = f(0, 0), and f(t, −t) = ½(1 + t²)² > ½.",
              "These points are √2·t from the origin, so they lie in any disc for t small enough. So (0, 0) is a saddle.",
            ].join("\n"),
            scores: { cases: 2, justified: 2, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "by the Hessian, in brief",
            answer: [
              "If ab ≠ 1, the gradient is 0 only for a = b = 0. If ab = 1, f = 0, which is the least it can be.",
              "At (0, 0) f_aa = f_bb = 0 and f_ab = −1, so the eigenvalues are ±1.",
              "One is negative and one positive, so f rises in one direction and falls in another, and (0, 0) is a saddle.",
            ].join("\n"),
            scores: { cases: 2, justified: 1, strategy: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a case lost",
            answer: [
              "The gradient is 0, so dividing by ab − 1 gives a = 0 and b = 0.",
              "So (0, 0) is the only critical point.",
              "There the Hessian has determinant −1, so it is a saddle.",
            ].join("\n"),
            scores: { cases: 0, justified: 0, strategy: 2, conclusion: 0 },
            failsAt: 1,
            failure: "missing-case",
          },
        ],
        hints: [
          "Either ab − 1 is 0 or it is not. Take the two cases in turn.",
          "Near (0, 0), try points where a and b are equal, and where they are opposite.",
        ],
      },
    ),
  }),

  // The landscapes of networks.
  written({
    id: "lls-orders",
    concept: "opt.loss-landscapes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "nc-symmetry",
    prompt:
      "A network has one hidden layer of 5 units, all different. In how many orders can the units be put without changing the function?",
    question: { kind: "number" },
    key: { kind: "number", value: 120 },
    wrong: ["25", "10", "32"],
    explanation: "Any order works, as long as each unit keeps its own weights: 5! = 120.",
    hints: ["Does the order of the units matter to the sum?", "Count the ways of arranging 5 things."],
    check: optpy("sum(1 for _ in itertools.permutations(range(5)))"),
  }),
  written({
    id: "lls-rescale",
    concept: "opt.loss-landscapes",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "nc-symmetry",
    prompt:
      "A unit computes $a\\operatorname{relu}(bx)$ with $a = 6$ and $b = 2$. If $a$ is changed to 3, what must $b$ be for the function to stay the same?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["1", "2", "5"],
    explanation: "For x > 0 the unit gives abx = 12x, so 3b = 12 and b = 4.",
    hints: ["For a positive x, what does the unit give?", "The product ab must not change."],
    check: optpy("F(6 * 2, 3)"),
  }),
  written({
    id: "lls-sharpness",
    concept: "opt.loss-landscapes",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "nc-sharp",
    prompt:
      "At a minimum of $\\frac12(ab - 1)^2$ the Hessian's eigenvalues are 0 and $a^2 + b^2$. What is the sharpness at $(2, 0.5)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4.25 },
    wrong: ["2.5", "4", "2"],
    explanation: "The largest eigenvalue is 2² + 0.5² = 4.25.",
    hints: ["Sharpness is the largest eigenvalue.", "Square both weights and add."],
    check: optpy("round(eig2(hess(lambda a, b: (a * b - 1) ** 2 / 2, [2, F(1, 2)]))[1], 6)"),
  }),
  written({
    id: "lls-limit",
    concept: "opt.loss-landscapes",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "nc-sharp",
    prompt: "Descent runs with $\\eta = 0.1$. What is the largest sharpness of a minimum at which it can settle?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["10", "0.2", "5"],
    explanation: "It needs |1 − 0.1λ| to be at most 1, so λ is at most 2/0.1 = 20.",
    hints: ["What does a step multiply the error in the sharpest direction by?", "That must not exceed 1 in size."],
    check: optpy("2 / F(1, 10)"),
  }),
  written({
    id: "lls-not-cause",
    concept: "opt.loss-landscapes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "nc-sharp",
    prompt: "Why can sharpness alone not decide how well a relu network generalises?",
    question: {
      kind: "choice",
      options: [
        "Sharpness cannot be measured for a network",
        "Every minimum of a network has the same sharpness",
        "Rescaling a unit's weights changes the sharpness and leaves the function exactly as it was",
        "Generalisation depends only on the training loss",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "Multiplying a by c and dividing b by c gives the same predictions on all data, at a very different sharpness. So two networks that generalise equally can be as flat or as sharp as you like.",
    hints: ["Which changes to the weights leave the function alone?", "What do they do to a² + b²?"],
  }),
  written({
    id: "lls-design",
    concept: "opt.loss-landscapes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "nc-sharp",
    prompt:
      "You suspect that small batches, not the extra steps they bring, make a network generalise better. Which test tells the two apart?",
    question: {
      kind: "choice",
      options: [
        "Compare one run at each batch size, for the same number of epochs",
        "Compare the flattest run with the sharpest",
        "Look for a correlation between batch size and test loss in past runs",
        "Train many random seeds at each batch size, for the same number of steps",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "Equal epochs give small batches more steps, so the two causes stay mixed. Holding the steps fixed removes that confounder, and many seeds show whether the difference is more than luck.",
    hints: [
      "What else changes when the batch changes and the epochs do not?",
      "Hold the confounder fixed, and allow for luck.",
    ],
  }),
  written({
    id: "lls-largest-rate",
    concept: "opt.loss-landscapes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "nc-sharp",
    prompt:
      "At $(3, \\frac13)$, a minimum of $\\frac12(ab - 1)^2$, the sharpness is $a^2 + b^2$. What is the largest $\\eta$ at which descent can settle there? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{9}{41}" },
    explanation: "The sharpness is 9 + 1/9 = 82/9, and 2 divided by that is 18/82 = 9/41.",
    hints: ["Work out the sharpness as one fraction.", "Divide 2 by it."],
    check: optpyq("2 / (F(3) ** 2 + F(1, 3) ** 2)"),
  }),
  written({
    id: "lls-flattest",
    concept: "opt.loss-landscapes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "nc-sharp",
    prompt:
      "The minima of $\\frac12(ab - 4)^2$ are the points with $ab = 4$, where the sharpness is $a^2 + b^2$. What is the smallest sharpness of any of them?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    explanation: "a² + b² = (a − b)² + 2ab = (a − b)² + 8, which is least when a = b = 2: 8.",
    hints: ["Write a² + b² with the help of (a − b)².", "ab is fixed at 4."],
    check: optpy("min(F(i, 10) ** 2 + (4 / F(i, 10)) ** 2 for i in range(1, 100))"),
  }),
  written({
    id: "lls-balance",
    concept: "opt.loss-landscapes",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "nc-sharp",
    prompt:
      "Take one step of descent on $\\frac12(ab - 1)^2$ with $\\eta = 0.1$ from $(2, 1)$. What is $a^2 - b^2$ afterwards?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.97 },
    explanation:
      "ab − 1 = 1, so a = 2 − 0.1 × 1 = 1.9 and b = 1 − 0.1 × 2 = 0.8. Then 3.61 − 0.64 = 2.97, a little less than the 3 it was: the step made the weights more balanced.",
    hints: ["The gradient is (b, a) times ab − 1.", "Take the step, then square and subtract."],
    check: optpy(
      'round(float((lambda p: p[0] ** 2 - p[1] ** 2)(gd(lambda a, b: (a * b - 1) ** 2 / 2, [2, 1], "0.1"))), 6)',
    ),
  }),
  written({
    id: "lls-code",
    concept: "opt.loss-landscapes",
    mode: "reasoning",
    difficulty: 1,
    slot: "nc-sharp",
    prompt:
      "The sharpness of a large network is found without its Hessian. Define `sharpness(grad, w, v, steps, h)`: `grad` takes a list of weights and returns the gradient there. Repeat `steps` times: scale `v` to length 1, then replace it by $\\frac{\\nabla f(w + hv) - \\nabla f(w - hv)}{2h}$, which is close to $Hv$. Return the length of the last `v`. When the largest eigenvalue in size is positive, that is the sharpness.",
    question: {
      kind: "code",
      fileName: "sharpness.py",
      starterCode: `import math


def sharpness(grad, w, v, steps, h):
    return 0.0
`,
      tests: `def test_a_diagonal_hessian():
    got = sharpness(lambda w: [3 * w[0], 10 * w[1]], [1.0, 2.0], [1.0, 1.0], 60, 1e-3)
    expect_close(got, 10.0, 1e-6)


def test_the_largest_need_not_be_the_last():
    got = sharpness(lambda w: [7 * w[0], 2 * w[1], w[2]], [0.0, 0.0, 0.0], [1.0, 1.0, 1.0], 60, 1e-3)
    expect_close(got, 7.0, 1e-6)


def test_weights_that_mix():
    got = sharpness(lambda w: [2 * w[0] + w[1], w[0] + 2 * w[1]], [5.0, -5.0], [1.0, 0.0], 60, 1e-3)
    expect_close(got, 3.0, 1e-6)


def two(w):
    r = w[0] * w[1] - 1
    return [w[1] * r, w[0] * r]


def test_a_flat_minimum():
    expect_close(sharpness(two, [1.0, 1.0], [1.0, 0.0], 40, 1e-4), 2.0, 1e-5)


def test_a_sharp_minimum():
    expect_close(sharpness(two, [5.0, 0.2], [1.0, 1.0], 40, 1e-4), 25.04, 1e-5)


def test_the_length_of_the_first_direction_does_not_matter():
    got = sharpness(lambda w: [4 * w[0]], [1.0], [250.0], 1, 1e-3)
    expect_close(got, 4.0, 1e-6)
`,
    },
    solution: `import math


def sharpness(grad, w, v, steps, h):
    for _ in range(steps):
        size = math.sqrt(sum(a * a for a in v))
        v = [a / size for a in v]
        ahead = grad([a + h * b for a, b in zip(w, v)])
        behind = grad([a - h * b for a, b in zip(w, v)])
        v = [(p - q) / (2 * h) for p, q in zip(ahead, behind)]
    return math.sqrt(sum(a * a for a in v))
`,
    hints: [
      "Scale v before you use it, on every round.",
      "Take the gradient at two points, a little ahead of w and a little behind it along v.",
    ],
  }),
  written({
    id: "lls-prove",
    concept: "opt.loss-landscapes",
    mode: "reasoning",
    difficulty: 1,
    slot: "nc-prove",
    ...proof(
      "Descent on $f(a, b) = \\frac12(ab - 1)^2$ takes $a' = a - \\eta b\\,r$ and $b' = b - \\eta a\\,r$, where $r = ab - 1$. Prove that $a'^2 - b'^2 = (a^2 - b^2)(1 - \\eta^2r^2)$. Deduce that if $0 < \\eta|r| < 1$ at a step, then that step makes $|a^2 - b^2|$ smaller, unless it is already 0. Then show that among the points with $ab = 1$, a smaller $|a^2 - b^2|$ means a smaller sharpness $a^2 + b^2$.",
      {
        rubric: [
          {
            criterion: "justified",
            guide: "Expands both squares: the terms −2ηabr cancel, and η²r²(b² − a²) is left.",
            concepts: ["opt.loss-landscapes"],
          },
          {
            criterion: "strategy",
            guide:
              "Uses 0 < 1 − η²r² < 1 for the second claim, and an identity such as (a² + b²)² = (a² − b²)² + 4a²b² for the third.",
            concepts: ["opt.loss-landscapes"],
          },
          {
            criterion: "cases",
            guide: "Deals with a² = b², where the difference stays 0, and with either sign of a² − b² by taking sizes.",
            concepts: ["opt.loss-landscapes"],
          },
          {
            criterion: "conclusion",
            guide: "On ab = 1, a² + b² = √((a² − b²)² + 4), which increases with |a² − b²|.",
            concepts: ["opt.loss-landscapes"],
          },
        ],
        solution: [
          "$a'^2 = a^2 - 2\\eta abr + \\eta^2b^2r^2$ and $b'^2 = b^2 - 2\\eta abr + \\eta^2a^2r^2$. Subtracting, the middle terms cancel: $a'^2 - b'^2 = a^2 - b^2 + \\eta^2r^2(b^2 - a^2) = (a^2 - b^2)(1 - \\eta^2r^2)$.",
          "If $0 < \\eta|r| < 1$, then $0 < 1 - \\eta^2r^2 < 1$. So $|a'^2 - b'^2| = (1 - \\eta^2r^2)|a^2 - b^2|$, which is less than $|a^2 - b^2|$ when that is not 0, and 0 when it is.",
          "For any $a$ and $b$, $(a^2 + b^2)^2 = (a^2 - b^2)^2 + 4a^2b^2$. Where $ab = 1$ this gives $a^2 + b^2 = \\sqrt{(a^2 - b^2)^2 + 4}$.",
          "The right side increases with $|a^2 - b^2|$, so a smaller $|a^2 - b^2|$ means a smaller $a^2 + b^2$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "a'² − b'² = (a − ηbr)² − (b − ηar)² = a² − b² − 2ηabr + 2ηabr + η²r²(b² − a²) = (a² − b²)(1 − η²r²).",
              "With 0 < η|r| < 1 the factor lies strictly between 0 and 1, so |a'² − b'²| < |a² − b²| if a² ≠ b², and if a² = b² both are 0.",
              "When ab = 1, (a² + b²)² = (a² − b²)² + 4(ab)² = (a² − b²)² + 4.",
              "So a² + b² = √((a² − b²)² + 4), an increasing function of |a² − b²|.",
            ].join("\n"),
            scores: { justified: 2, strategy: 2, cases: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the balanced case not mentioned",
            answer: [
              "Expanding, the cross terms −2ηabr cancel and a'² − b'² = (a² − b²) − η²r²(a² − b²).",
              "The factor 1 − η²r² is between 0 and 1, so the size of the difference falls.",
              "On ab = 1 we have (a² + b²)² = (a² − b²)² + 4, so the sharpness is smaller when |a² − b²| is.",
            ].join("\n"),
            scores: { justified: 2, strategy: 2, cases: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a sum in place of a difference",
            answer: [
              "a'² + b'² = a² + b² − 4ηabr + η²r²(a² + b²).",
              "For small η the last term can be dropped, so a² + b² falls when abr > 0.",
              "So the sharpness always falls.",
            ].join("\n"),
            scores: { justified: 0, strategy: 0, cases: 0, conclusion: 0 },
            failsAt: 2,
            failure: "non-sequitur",
          },
        ],
        hints: ["Expand both squares and subtract. Which terms cancel?", "How are a² + b², a² − b² and ab related?"],
      },
    ),
  }),
];
