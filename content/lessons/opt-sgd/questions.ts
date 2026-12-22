import "server-only";
import { proof } from "@/content/make";
import { optpy } from "@/content/optimisation";
import { written } from "@/engine/learn/items";

/** The questions written for Stochastic gradient descent. */
export const questions = [
  // Stochastic gradients and mini-batches.
  written({
    id: "sgd-expected",
    concept: "opt.sgd",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "sgd-batches",
    prompt:
      "At $w$, the slopes of four examples are 2, −1, 5 and 6. A mini-batch of 2 is drawn at random. What is the expected value of its slope?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["6", "12", "3.5"],
    explanation:
      "A mini-batch slope is unbiased, so its expected value is the full slope, (2 − 1 + 5 + 6)/4 = 3, whatever the batch size.",
    hints: ["Is a mini-batch estimate biased?", "Work out the full slope."],
    check: optpy("F(sum(F(a + b, 2) for a, b in itertools.product([2, -1, 5, 6], repeat=2)), 16)"),
  }),
  written({
    id: "sgd-spread",
    concept: "opt.sgd",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "sgd-batches",
    prompt:
      "The gradients of single examples have variance $\\sigma^2 = 36$ about the full gradient. What is the mean squared error of a batch of 9, drawn with replacement?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["12", "6", "27"],
    explanation: "The mean squared error is σ²/B = 36/9 = 4.",
    hints: ["Averaging B independent draws divides the variance.", "By B, not by its square root."],
    check: optpy("F(36, 9)"),
  }),
  written({
    id: "sgd-epoch",
    concept: "opt.sgd",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "sgd-batches",
    prompt: "A data set has 50,000 examples and the batch size is 250. How many steps make one epoch?",
    question: { kind: "number" },
    key: { kind: "number", value: 200 },
    wrong: ["250", "2000", "500"],
    explanation: "One epoch reads every example once: 50,000/250 = 200 steps.",
    hints: ["An epoch is one pass through the data.", "How many batches is that?"],
    check: optpy("50000 // 250"),
  }),
  written({
    id: "sgd-half-noise",
    concept: "opt.sgd",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "sgd-batches",
    prompt:
      "With a batch of 32, the typical error of the gradient, the square root of its mean squared error, is 0.6. What batch size brings it down to 0.3?",
    question: { kind: "number" },
    key: { kind: "number", value: 128 },
    wrong: ["64", "16", "1024"],
    explanation: "The typical error falls like 1/√B, so halving it takes four times the batch: 128.",
    hints: [
      "Which falls like 1/B: the typical error or its square?",
      "To halve a square root, divide what is under it by 4.",
    ],
    check: optpy('F(32) * (F("0.6") / F("0.3")) ** 2'),
  }),
  written({
    id: "sgd-scaling",
    concept: "opt.sgd",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "sgd-batches",
    prompt:
      "A run works well with a batch of 64 and a rate of 0.1. The batch grows to 512. What rate does linear scaling suggest?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.8 },
    wrong: ["0.1", "0.0125", "6.4"],
    explanation: "The batch is 8 times larger, so try a rate 8 times larger, 0.8.",
    hints: ["By what factor did the batch grow?", "Linear scaling multiplies the rate by the same factor."],
    check: optpy('F("0.1") * F(512, 64)'),
  }),
  written({
    id: "sgd-shuffled",
    concept: "opt.sgd",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "sgd-batches",
    prompt:
      "A data set has 101 examples, whose gradients have variance $\\sigma^2 = 22$ about the full gradient. What is the mean squared error of a batch of 11 drawn without replacement?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.8 },
    explanation: "With replacement it would be 22/11 = 2. Without, multiply by (n − B)/(n − 1) = 90/100: 1.8.",
    hints: ["Start from σ²/B.", "Drawing without replacement multiplies it by (n − B)/(n − 1)."],
    check: optpy("F(22, 11) * F(101 - 11, 101 - 1)"),
  }),
  written({
    id: "sgd-one-step",
    concept: "opt.sgd",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "sgd-batches",
    prompt:
      "A model predicts $wx$, and an example's loss is $\\frac12(wx - y)^2$. At $w = 1$, take one step with $\\eta = 0.1$ on the mini-batch $(x, y) = (1, 3)$ and $(2, 5)$. What is the new $w$?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.4 },
    explanation: "The slopes are (1 − 3) × 1 = −2 and (2 − 5) × 2 = −6, with mean −4. So w = 1 + 0.1 × 4 = 1.4.",
    hints: ["An example's slope is (wx − y)x.", "Average the two slopes, then step."],
    check: optpy('gd(lambda w: ((w - 3) ** 2 / 2 + (2 * w - 5) ** 2 / 2) / 2, [1], "0.1")[0]'),
  }),
  written({
    id: "sgd-from-slopes",
    concept: "opt.sgd",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "sgd-batches",
    prompt:
      "At $w$ the slopes of four examples are 0, 4, 4 and 8. What is the mean squared error of a batch of 4 drawn with replacement, as an estimate of the full slope?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The full slope is 4, and σ² = (16 + 0 + 0 + 16)/4 = 8. A batch of 4 has mean squared error 8/4 = 2. It is not 0, since some examples may be drawn twice and others not at all.",
    hints: ["Work out the variance of one draw first.", "Then divide by the batch size."],
    check: optpy("sum((F(sum(t), 4) - 4) ** 2 for t in itertools.product([0, 4, 4, 8], repeat=4)) / F(4 ** 4)"),
  }),
  written({
    id: "sgd-epoch-code",
    concept: "opt.sgd",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sgd-batches",
    prompt:
      "A model predicts $wx$ from one weight, and an example's loss is $\\frac12(wx - y)^2$. Define `one_epoch(w, xs, ys, order, size, rate)`: go through the examples in the order of the indices in `order`, in batches of `size`, and after each batch move `w` against the batch's average slope. The last batch may be smaller, and is averaged over its own examples. Return the final `w`.",
    question: {
      kind: "code",
      fileName: "one_epoch.py",
      starterCode: `def one_epoch(w, xs, ys, order, size, rate):
    return w
`,
      tests: `def test_one_example():
    expect_close(one_epoch(0.0, [2.0], [3.0], [0], 1, 0.1), 0.6)


def test_a_full_batch_is_descent():
    expect_close(one_epoch(1.0, [1.0, 2.0], [3.0, 5.0], [0, 1], 2, 0.1), 1.4)


def test_batches_of_one_step_twice():
    expect_close(one_epoch(1.0, [1.0, 2.0], [3.0, 5.0], [0, 1], 1, 0.1), 1.72)


def test_the_order_matters():
    expect_close(one_epoch(1.0, [1.0, 2.0], [3.0, 5.0], [1, 0], 1, 0.1), 1.74)


def test_a_smaller_last_batch_has_its_own_average():
    got = one_epoch(0.0, [1.0, 1.0, 1.0], [2.0, 4.0, 8.0], [0, 1, 2], 2, 0.5)
    expect_close(got, 4.75)


def test_a_batch_larger_than_the_data():
    expect_close(one_epoch(0.0, [1.0, 1.0], [2.0, 4.0], [0, 1], 10, 0.5), 1.5)


def test_a_perfect_fit_stays():
    expect_close(one_epoch(2.0, [1.0, 3.0], [2.0, 6.0], [1, 0], 1, 0.05), 2.0)
`,
    },
    solution: `def one_epoch(w, xs, ys, order, size, rate):
    for start in range(0, len(order), size):
        batch = order[start : start + size]
        slope = sum((w * xs[i] - ys[i]) * xs[i] for i in batch) / len(batch)
        w = w - rate * slope
    return w
`,
    hints: [
      "range with a step gives the start of each batch, and a slice past the end is just shorter.",
      "Every slope in a batch uses the same w. Change w only after the batch.",
    ],
  }),

  // The noise floor.
  written({
    id: "nf-theorem",
    concept: "opt.sgd-noise",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "sgd-noise",
    prompt:
      "$f$ is 10-smooth and 1-strongly convex, and the gradient's mean squared error is 4. What noise floor does the theorem give at $\\eta = 0.01$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["0.4", "0.02", "2"],
    explanation: "ηLσ²/(2μ) = 0.01 × 10 × 4/2 = 0.2.",
    hints: ["The floor is the part of the bound without k.", "It is ηLσ²/(2μ)."],
    check: optpy("F(1, 100) * 10 * 4 / 2"),
  }),
  written({
    id: "nf-quarter",
    concept: "opt.sgd-noise",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "sgd-noise",
    prompt:
      "The learning rate is cut to a quarter. What does the theorem's noise floor become, as a share of what it was?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["0.5", "0.0625", "4"],
    explanation: "The floor ηLσ²/(2μ) is in proportion to η, so it falls to a quarter.",
    hints: ["How does η enter the floor?", "It is not squared."],
    check: optpy("F(1, 4)"),
  }),
  written({
    id: "nf-balance",
    concept: "opt.sgd-noise",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "sgd-noise",
    prompt:
      "One weight follows $w \\leftarrow w - \\eta(w + \\xi)$, where the noise $\\xi$ has mean 0 and variance 3, and $\\eta = 0.5$. What does $E[w^2]$ settle at?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0.75", "1.5", "3"],
    explanation:
      "It settles where m = 0.25m + 0.25 × 3, so m = 0.75/0.75 = 1. The formula agrees: 0.5 × 3/(2 − 0.5) = 1.",
    hints: ["Write E[w²] after a step from E[w²] before it.", "At the balance the two are equal."],
    check: optpy("round(zero(lambda m: m - (0.25 * m + 0.25 * 3)), 9)"),
  }),
  written({
    id: "nf-conditions",
    concept: "opt.sgd-noise",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "sgd-noise",
    prompt: "Which schedule has $\\sum\\eta_k = \\infty$ and $\\sum\\eta_k^2 < \\infty$?",
    question: {
      kind: "choice",
      options: [
        "$\\eta_k = 0.1$",
        "$\\eta_k = \\frac{1}{\\sqrt k}$",
        "$\\eta_k = \\frac{1}{k^2}$",
        "$\\eta_k = \\frac{1}{k}$",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "The harmonic series 1/k diverges and 1/k² converges. A constant and 1/√k have squares that add up to infinity, and the sum of 1/k² is finite, so those steps cannot reach far enough.",
    hints: [
      "Check the sum of the rates and the sum of their squares apart.",
      "Sums of 1/k to a power are finite when the power is above 1.",
    ],
  }),
  written({
    id: "nf-batch",
    concept: "opt.sgd-noise",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "sgd-noise",
    prompt:
      "At a fixed learning rate, the batch grows from 16 to 128. What does the theorem's noise floor become, as a share of what it was?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.125 },
    wrong: ["0.25", "8", "0.5"],
    explanation:
      "The floor is in proportion to the gradient's mean squared error, σ²/B. A batch 8 times larger makes it an eighth.",
    hints: ["Which part of the floor does the batch change?", "The mean squared error falls like 1/B."],
    check: optpy("F(16, 128)"),
  }),
  written({
    id: "nf-next",
    concept: "opt.sgd-noise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "sgd-noise",
    prompt:
      "One weight follows $w \\leftarrow w - \\eta(2w + \\xi)$ with $\\eta = 0.25$, where the fresh noise $\\xi$ has mean 0 and variance 4. Now $E[w^2] = 10$. What is it after one step?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.75 },
    explanation: "w becomes 0.5w − 0.25ξ. So E[w²] = 0.25 × 10 + 0.0625 × 4 = 2.5 + 0.25 = 2.75.",
    hints: ["Collect the terms in w and in ξ.", "The cross term averages to 0, as the noise is independent of w."],
    check: optpy("sum(F(1, 4) * (w - F(1, 4) * (2 * w + x)) ** 2 for w in (2, 4) for x in (2, -2))"),
  }),
  written({
    id: "nf-rate",
    concept: "opt.sgd-noise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "sgd-noise",
    prompt:
      "$f$ is 5-smooth and 1-strongly convex, and the gradient's mean squared error is 2. What is the largest $\\eta$ whose noise floor, by the theorem, is at most 0.01?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.002 },
    explanation: "The floor is η × 5 × 2/2 = 5η, which is at most 0.01 when η is at most 0.002.",
    hints: ["Write the floor as a number times η.", "Then solve for η."],
    check: optpy("F(1, 100) * 2 * 1 / (5 * 2)"),
  }),
  written({
    id: "nf-running",
    concept: "opt.sgd-noise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "sgd-noise",
    prompt:
      "Start at $w_0 = 0$ and read the values 4, 9 and 5, one a step, with $w_k = w_{k-1} - \\frac1k(w_{k-1} - x_k)$. What is $w_3$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation: "With the rate 1/k the weight is the running mean: 4, then 6.5, then 6, which is (4 + 9 + 5)/3.",
    hints: [
      "Work out the first step: where does a rate of 1 land?",
      "What does each later step do to the mean so far?",
    ],
    check: optpy("(lambda w: [w := w - F(1, k) * (w - x) for k, x in enumerate([4, 9, 5], 1)][-1])(F(0))"),
  }),
  written({
    id: "nf-prove",
    concept: "opt.sgd-noise",
    mode: "reasoning",
    difficulty: 1,
    slot: "sgd-prove",
    ...proof(
      "Let $\\lambda > 0$ and $0 < \\eta < \\frac{2}{\\lambda}$. A weight follows $w_{k+1} = w_k - \\eta(\\lambda w_k + \\xi_k)$, where each $\\xi_k$ is independent of $w_k$, with mean 0 and variance $\\sigma^2$. Let $m_k = E[w_k^2]$. Prove that $m_{k+1} = (1 - \\eta\\lambda)^2m_k + \\eta^2\\sigma^2$, and that $m_k \\to \\frac{\\eta\\sigma^2}{\\lambda(2 - \\eta\\lambda)}$ whatever $m_0$ is.",
      {
        rubric: [
          {
            criterion: "justified",
            guide:
              "Squares w_{k+1} = (1 − ηλ)w_k − ηξ_k and shows the cross term has mean −2η(1 − ηλ)E[w_k]E[ξ_k] = 0 by independence, with E[ξ_k²] = σ².",
            concepts: ["opt.sgd-noise", "prob.expectation"],
          },
          {
            criterion: "strategy",
            guide: "Finds the fixed point m* of the recurrence and studies m_k − m*, or sums the geometric series.",
            concepts: ["opt.sgd-noise"],
          },
          {
            criterion: "definitions",
            guide:
              "Shows (1 − ηλ)² < 1 from 0 < ηλ < 2, which is what makes the powers tend to 0 and the fixed point exist.",
            concepts: ["opt.sgd-noise", "seq.infinite-sum"],
          },
          {
            criterion: "conclusion",
            guide:
              "Solves for m* = η²σ²/(1 − (1 − ηλ)²) = ησ²/(λ(2 − ηλ)) and concludes that m_k tends to it for any m_0.",
            concepts: ["opt.sgd-noise"],
          },
        ],
        solution: [
          "Write $w_{k+1} = (1 - \\eta\\lambda)w_k - \\eta\\xi_k$ and square: $w_{k+1}^2 = (1 - \\eta\\lambda)^2w_k^2 - 2\\eta(1 - \\eta\\lambda)w_k\\xi_k + \\eta^2\\xi_k^2$.",
          "As $\\xi_k$ is independent of $w_k$ with mean 0, $E[w_k\\xi_k] = E[w_k]E[\\xi_k] = 0$, and $E[\\xi_k^2] = \\sigma^2$. So $m_{k+1} = (1 - \\eta\\lambda)^2m_k + \\eta^2\\sigma^2$.",
          "Let $\\rho = (1 - \\eta\\lambda)^2$. Since $0 < \\eta\\lambda < 2$, $-1 < 1 - \\eta\\lambda < 1$, so $0 \\le \\rho < 1$. The number $m^* = \\frac{\\eta^2\\sigma^2}{1 - \\rho}$ satisfies $m^* = \\rho m^* + \\eta^2\\sigma^2$.",
          "Subtracting, $m_{k+1} - m^* = \\rho(m_k - m^*)$, so $m_k - m^* = \\rho^k(m_0 - m^*) \\to 0$, whatever $m_0$ is.",
          "Finally $1 - \\rho = 1 - (1 - \\eta\\lambda)^2 = \\eta\\lambda(2 - \\eta\\lambda)$, so $m^* = \\frac{\\eta\\sigma^2}{\\lambda(2 - \\eta\\lambda)}$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "w_{k+1} = (1 − ηλ)w_k − ηξ_k, so w_{k+1}² = (1 − ηλ)²w_k² − 2η(1 − ηλ)w_kξ_k + η²ξ_k².",
              "Independence and E[ξ_k] = 0 make the middle term's mean 0, and E[ξ_k²] = σ², so m_{k+1} = (1 − ηλ)²m_k + η²σ².",
              "0 < ηλ < 2 gives |1 − ηλ| < 1, so ρ = (1 − ηλ)² < 1. Let m* = η²σ²/(1 − ρ) = ησ²/(λ(2 − ηλ)); it is fixed by the recurrence.",
              "Then m_k − m* = ρ^k(m_0 − m*) → 0.",
            ].join("\n"),
            scores: { justified: 2, strategy: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the condition on η only quoted",
            answer: [
              "Expanding the square, the cross term vanishes because the noise has mean 0 and is independent of w_k, which leaves m_{k+1} = ρm_k + η²σ² with ρ = (1 − ηλ)².",
              "So m_k = ρ^k m_0 + η²σ²(1 + ρ + … + ρ^{k−1}).",
              "The rate is small enough that this converges, to η²σ²/(1 − ρ) = ησ²/(λ(2 − ηλ)).",
            ].join("\n"),
            scores: { justified: 2, strategy: 2, definitions: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "the limit assumed",
            answer: [
              "Taking means, m_{k+1} = (1 − ηλ)²m_k + η²σ².",
              "In the limit m_{k+1} = m_k = m, so m(1 − (1 − ηλ)²) = η²σ² and m = ησ²/(λ(2 − ηλ)).",
              "So m_k tends to this.",
            ].join("\n"),
            scores: { justified: 1, strategy: 0, definitions: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Square the recurrence and take means. Which term has mean 0, and why?",
          "Compare m_k with the value the recurrence leaves unchanged.",
        ],
      },
    ),
  }),

  // Learning-rate schedules.
  written({
    id: "lrs-half-way",
    concept: "opt.lr-schedules",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "sgd-schedules",
    prompt: "Cosine decay runs from a peak of 0.4 down to 0. What is the rate half-way through?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["0.4", "0.1", "0.283"],
    explanation: "Half-way, cos(π/2) = 0, so the rate is half the peak, 0.2.",
    hints: ["The cosine's angle runs from 0 to π.", "What is the cosine half-way?"],
    check: optpy("round(0.4 / 2 * (1 + math.cos(math.pi / 2)), 9)"),
  }),
  written({
    id: "lrs-step",
    concept: "opt.lr-schedules",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "sgd-schedules",
    prompt: "The rate starts at 0.1 and is halved every 30 epochs. What is it during epoch 75, counting from 0?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.025 },
    wrong: ["0.05", "0.0125", "0.04"],
    explanation: "By epoch 75 it has been halved at 30 and at 60: 0.1/4 = 0.025.",
    hints: ["How many times has it been halved by then?", "Count whole blocks of 30 epochs."],
    check: optpy('F("0.1") * F(1, 2) ** (75 // 30)'),
  }),
  written({
    id: "lrs-warm-up",
    concept: "opt.lr-schedules",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "sgd-schedules",
    prompt: "Warm-up climbs in a straight line from 0 to 0.004 over 1000 steps. What is the rate at step 250?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.001 },
    wrong: ["0.004", "0.002", "0.016"],
    explanation: "A quarter of the way up: 0.004 × 250/1000 = 0.001.",
    hints: ["What share of the warm-up is done?", "Take that share of the peak."],
    check: optpy('F("0.004") * F(250, 1000)'),
  }),
  written({
    id: "lrs-third",
    concept: "opt.lr-schedules",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "sgd-schedules",
    prompt: "Cosine decay runs from 0.8 to 0 over 900 steps. What is the rate at step 300?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    wrong: ["0.4", "0.533", "0.2"],
    explanation: "At a third of the way the angle is π/3, whose cosine is 0.5. So the rate is 0.4 × 1.5 = 0.6.",
    hints: ["What angle is a third of π?", "The rate is half the peak, times 1 plus the cosine."],
    check: optpy("round(0.4 * (1 + math.cos(math.pi * 300 / 900)), 9)"),
  }),
  written({
    id: "lrs-why-warm",
    concept: "opt.lr-schedules",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "sgd-schedules",
    prompt: "Why do long training runs often begin with a warm-up?",
    question: {
      kind: "choice",
      options: [
        "To lower the noise floor at the end of the run",
        "To make every example count equally",
        "Because curvature and gradients at random weights are often large, and a full rate could throw the first steps far away",
        "Because the rate must meet Robbins and Monro's conditions",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "At the start the largest curvature is often high, so the largest safe rate is low. Warm-up waits until the weights have moved somewhere calmer. The floor at the end depends on the last rates, not the first.",
    hints: ["Which end of the run does warm-up change?", "What limits the rate that is safe at a point?"],
  }),
  written({
    id: "lrs-cosine-floor",
    concept: "opt.lr-schedules",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "sgd-schedules",
    prompt:
      "Cosine decay runs from $\\eta_{\\max} = 0.1$ to $\\eta_{\\min} = 0.02$ over 600 steps. What is the rate at step 400?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.04 },
    explanation: "The angle is 2π/3, whose cosine is −0.5. So the rate is 0.02 + 0.04 × (1 − 0.5) = 0.04.",
    hints: ["What angle is two thirds of π, and what is its cosine?", "Half the gap between the two rates is 0.04."],
    check: optpy("round(0.02 + 0.04 * (1 + math.cos(math.pi * 400 / 600)), 9)"),
  }),
  written({
    id: "lrs-warm-cosine",
    concept: "opt.lr-schedules",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "sgd-schedules",
    prompt:
      "A run of 1100 steps warms up over its first 100 steps to a peak of 0.6, then follows a cosine down to 0 at the last step. What is the rate at step 600?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.3 },
    explanation:
      "The cosine starts at step 100 and lasts 1000 steps, so step 600 is half-way along it: half the peak, 0.3.",
    hints: ["Count the cosine from the end of the warm-up.", "How far along the cosine is step 600?"],
    check: optpy("round(0.3 * (1 + math.cos(math.pi * (600 - 100) / (1100 - 100))), 9)"),
  }),
  written({
    id: "lrs-decays",
    concept: "opt.lr-schedules",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "sgd-schedules",
    prompt:
      "Step decay multiplies the rate by 0.2 every 10 epochs, starting from 0.1. During which epoch, counting from 0, does the rate first fall below 0.0001?",
    question: { kind: "number" },
    key: { kind: "number", value: 50 },
    explanation:
      "After m decays the rate is 0.1 × 0.2^m. Four decays give 0.00016 and five give 0.000032, so it first falls below at the fifth decay, epoch 50.",
    hints: ["How many decays does it take?", "The m-th decay comes at epoch 10m."],
    check: optpy('next(e for e in itertools.count() if F("0.1") * F(1, 5) ** (e // 10) < F("0.0001"))'),
  }),
  written({
    id: "lrs-code",
    concept: "opt.lr-schedules",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "sgd-schedules",
    prompt:
      "Define `rate_at(step, peak, warmup, total, low)`: the learning rate at `step` of a run of `total` steps. It climbs in a straight line from 0 at step 0 to `peak` at step `warmup`, then follows a cosine down to `low` at step `total`, and stays at `low` after that. `warmup` may be 0, and then the run starts at the peak.",
    question: {
      kind: "code",
      fileName: "schedule.py",
      starterCode: `import math


def rate_at(step, peak, warmup, total, low):
    return peak
`,
      tests: `def test_the_start_of_the_warm_up():
    expect_close(rate_at(0, 0.4, 100, 1100, 0.0), 0.0)


def test_half_way_up():
    expect_close(rate_at(50, 0.4, 100, 1100, 0.0), 0.2)


def test_the_peak():
    expect_close(rate_at(100, 0.4, 100, 1100, 0.0), 0.4)


def test_half_way_down():
    expect_close(rate_at(600, 0.4, 100, 1100, 0.1), 0.25)


def test_a_third_of_the_way_down():
    expect_close(rate_at(400, 0.8, 100, 1000, 0.0), 0.6)


def test_the_last_step():
    expect_close(rate_at(1100, 0.4, 100, 1100, 0.1), 0.1)


def test_after_the_end():
    expect_close(rate_at(5000, 0.4, 100, 1100, 0.1), 0.1)


def test_no_warm_up():
    expect_close(rate_at(0, 0.4, 0, 10, 0.0), 0.4)
    expect_close(rate_at(5, 0.4, 0, 10, 0.0), 0.2)
`,
    },
    solution: `import math


def rate_at(step, peak, warmup, total, low):
    if step < warmup:
        return peak * step / warmup
    if step >= total:
        return low
    done = (step - warmup) / (total - warmup)
    return low + (peak - low) / 2 * (1 + math.cos(math.pi * done))
`,
    hints: [
      "Deal with the warm-up first. If there is none, no step is before its end.",
      "For the cosine, work out what share of the steps after the warm-up is done.",
    ],
  }),
];
