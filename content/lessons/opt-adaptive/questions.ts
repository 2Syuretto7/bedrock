import "server-only";
import { proof } from "@/content/make";
import { optpy, optpyq } from "@/content/optimisation";
import { written } from "@/engine/learn/items";

/** The questions written for Adaptive methods. */
export const questions = [
  // AdaGrad and RMSProp.
  written({
    id: "adg-first",
    concept: "opt.adagrad-rmsprop",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ad-scale",
    prompt:
      "AdaGrad runs with $\\eta = 0.1$ and $\\varepsilon = 0$. A weight's first gradient is −40. How far does the weight move?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.1 },
    wrong: ["4", "0.0025", "0.4"],
    explanation: "s = 40², so the step is 0.1 × 40/40 = 0.1. The first step always has length η.",
    hints: ["Work out s after one gradient.", "Its root is the gradient's own size."],
    check: optpy("round(abs(adagrad([-40], 0.1)[0]), 9)"),
  }),
  written({
    id: "adg-third",
    concept: "opt.adagrad-rmsprop",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "ad-scale",
    prompt:
      "AdaGrad runs with $\\eta = 0.13$ and $\\varepsilon = 0$. A weight's gradients are 3, 4 and 12. How long is the third step?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.12 },
    wrong: ["0.13", "1.56", "0.082"],
    explanation: "s = 9 + 16 + 144 = 169, whose root is 13. The step is 0.13 × 12/13 = 0.12.",
    hints: ["Add up the squares of all three gradients.", "Divide the last gradient by the root of the sum."],
    check: optpy("round(adagrad([3, 4, 12], 0.13)[2], 9)"),
  }),
  written({
    id: "adg-steady",
    concept: "opt.adagrad-rmsprop",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ad-scale",
    prompt:
      "A weight's gradient is the same at every step. With $\\eta = 0.6$ and $\\varepsilon = 0$, how long is AdaGrad's ninth step?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["0.6", "0.0667", "0.3"],
    explanation: "After nine steps s is 9g², so the step is 0.6 × g/(3g) = 0.2.",
    hints: ["What is s after nine equal gradients?", "Its root is √9 times the gradient."],
    check: optpy("round(adagrad([7] * 9, 0.6)[8], 9)"),
  }),
  written({
    id: "adg-units",
    concept: "opt.adagrad-rmsprop",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ad-scale",
    prompt:
      "A feature is measured in grams instead of kilograms, and all the gradients of its weight become 1000 times larger. With $\\varepsilon = 0$, by what factor do RMSProp's steps for that weight change?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["1000", "0.001", "31.6"],
    explanation:
      "The root of the running mean of squares grows 1000 times too, and cancels the gradient's 1000. The steps do not change.",
    hints: ["What happens to s, and to its root?", "The step is the gradient over that root."],
    check: optpy("round(rmsprop([3000, -5000], 0.1, 0.9)[1] / rmsprop([3, -5], 0.1, 0.9)[1], 9)"),
  }),
  written({
    id: "adg-running",
    concept: "opt.adagrad-rmsprop",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ad-scale",
    prompt: "RMSProp with $\\rho = 0.9$ has $s = 4$ for a weight, and its next gradient is 12. What is $s$ then?",
    question: { kind: "number" },
    key: { kind: "number", value: 18 },
    wrong: ["148", "130", "4.8"],
    explanation: "s = 0.9 × 4 + 0.1 × 144 = 3.6 + 14.4 = 18.",
    hints: ["The old value gets ρ and the new square gets 1 − ρ.", "Square the gradient first."],
    check: optpy("F(9, 10) * 4 + F(1, 10) * 12 ** 2"),
  }),
  written({
    id: "adg-two-steps",
    concept: "opt.adagrad-rmsprop",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 85,
    slot: "ad-scale",
    prompt:
      "AdaGrad runs with $\\eta = 1$ and $\\varepsilon = 0$ from $w = 5$. The weight's first two gradients are 6 and 8. What is $w$ after both steps?",
    question: { kind: "number" },
    key: { kind: "number", value: 3.2 },
    explanation:
      "The first step is 6/6 = 1. Then s = 36 + 64 = 100, and the second is 8/10 = 0.8. So w = 5 − 1.8 = 3.2.",
    hints: ["Find each step's length in turn.", "The second divides by the root of both squares together."],
    check: optpy("round(5 - sum(adagrad([6, 8], 1)), 9)"),
  }),
  written({
    id: "adg-rms-start",
    concept: "opt.adagrad-rmsprop",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ad-scale",
    prompt:
      "RMSProp starts with $s = 0$ and has no bias correction. With $\\rho = 0.99$, $\\eta = 0.01$ and $\\varepsilon = 0$, how long is its first step?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.1 },
    explanation: "s = 0.01g², whose root is 0.1|g|. So the first step is 0.01/0.1 = 0.1, ten times η.",
    hints: ["What is s after one gradient?", "Its root is smaller than the gradient."],
    check: optpy("round(rmsprop([5], 0.01, 0.99)[0], 9)"),
  }),
  written({
    id: "adg-fading",
    concept: "opt.adagrad-rmsprop",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "ad-scale",
    prompt:
      "A weight's gradient is the same at every step. With $\\varepsilon = 0$, at which step is AdaGrad's step first no longer than $\\eta/20$?",
    question: { kind: "number" },
    key: { kind: "number", value: 400 },
    explanation: "The t-th step is η/√t, which is η/20 when √t = 20, so at step 400.",
    hints: ["How long is the t-th step under a steady gradient?", "Solve √t = 20."],
    check: optpy("next(t for t, s in enumerate(adagrad([1] * 500, 20), 1) if s <= 1 + 1e-12)"),
  }),
  written({
    id: "adg-prove",
    concept: "opt.adagrad-rmsprop",
    mode: "reasoning",
    difficulty: 1,
    slot: "ad-prove",
    ...proof(
      "AdaGrad meets the gradients $g_1, \\dots, g_T$ of one weight, with $g_1 \\ne 0$. Let $s_t = g_1^2 + \\dots + g_t^2$ and $s_0 = 0$. Prove that $\\sum_{t=1}^T\\frac{g_t^2}{\\sqrt{s_t}} \\le 2\\sqrt{s_T}$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Bounds each term by a difference 2(√s_t − √s_{t−1}) and adds, so that the sum telescopes. Induction on T with the same inequality is as good.",
            concepts: ["opt.adagrad-rmsprop"],
          },
          {
            criterion: "justified",
            guide:
              "g_t² = s_t − s_{t−1} = (√s_t − √s_{t−1})(√s_t + √s_{t−1}) ≤ 2√s_t(√s_t − √s_{t−1}), using s_{t−1} ≤ s_t.",
            concepts: ["opt.adagrad-rmsprop"],
          },
          {
            criterion: "definitions",
            guide: "Notes that s_t > 0, as g₁ ≠ 0, so dividing by √s_t is allowed, and that s_t never falls.",
            concepts: ["opt.adagrad-rmsprop"],
          },
          { criterion: "conclusion", guide: "Telescopes to 2(√s_T − √s_0) = 2√s_T.", concepts: ["seq.sigma"] },
        ],
        solution: [
          "Since $g_1 \\ne 0$, $s_t \\ge g_1^2 > 0$ for $t \\ge 1$, so every term is defined. Also $s_{t-1} \\le s_t$.",
          "$g_t^2 = s_t - s_{t-1} = (\\sqrt{s_t} - \\sqrt{s_{t-1}})(\\sqrt{s_t} + \\sqrt{s_{t-1}})$. The first factor is not negative and the second is at most $2\\sqrt{s_t}$, so $g_t^2 \\le 2\\sqrt{s_t}(\\sqrt{s_t} - \\sqrt{s_{t-1}})$.",
          "Dividing by $\\sqrt{s_t} > 0$, $\\frac{g_t^2}{\\sqrt{s_t}} \\le 2(\\sqrt{s_t} - \\sqrt{s_{t-1}})$.",
          "Adding over $t = 1, \\dots, T$, the right side telescopes to $2(\\sqrt{s_T} - \\sqrt{s_0}) = 2\\sqrt{s_T}$. $\\blacksquare$",
        ].join("\n"),
        alternatives: [
          "Compare the sum with an integral: g_t²/√s_t is at most the integral of 1/√u from s_{t−1} to s_t, and these add up to the integral from 0 to s_T, which is 2√s_T.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "g₁ ≠ 0, so s_t > 0 for all t ≥ 1, and s_{t−1} ≤ s_t because squares are not negative.",
              "g_t² = s_t − s_{t−1} = (√s_t − √s_{t−1})(√s_t + √s_{t−1}) ≤ (√s_t − √s_{t−1})·2√s_t.",
              "Divide by √s_t: g_t²/√s_t ≤ 2√s_t − 2√s_{t−1}.",
              "Sum from 1 to T. It telescopes to 2√s_T − 2√0 = 2√s_T.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "division not justified",
            answer: [
              "g_t² = s_t − s_{t−1}, a difference of two squares of roots, so g_t² = (√s_t − √s_{t−1})(√s_t + √s_{t−1}).",
              "The second factor is at most 2√s_t, so g_t²/√s_t ≤ 2(√s_t − √s_{t−1}).",
              "Adding these up gives 2√s_T.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "each term compared with the last",
            answer: [
              "s_t ≤ s_T, so 1/√s_t ≤ 1/√s_T.",
              "So the sum is at most Σg_t²/√s_T = s_T/√s_T = √s_T, which is less than 2√s_T.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 1, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write g_t² in terms of s_t and s_{t−1}, and factorise.",
          "Aim for a difference of roots, so that the sum telescopes.",
        ],
      },
    ),
  }),

  // Adam, with bias correction.
  written({
    id: "adm-first",
    concept: "opt.adam",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ad-adam",
    prompt:
      "Adam runs with $\\eta = 0.001$ and $\\varepsilon = 0$. A weight's first gradient is 0.03. How far does the weight move?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.001 },
    wrong: ["0.00003", "0.00316", "0.0001"],
    explanation:
      "After the correction, m̂ = g and v̂ = g², so the first step has length η = 0.001, whatever the gradient.",
    hints: ["What are the corrected means after one gradient?", "Divide one by the root of the other."],
    check: optpy("round(adam([0.03], 0.001)[0], 9)"),
  }),
  written({
    id: "adm-mean",
    concept: "opt.adam",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ad-adam",
    prompt:
      "$\\beta_1 = 0.9$. A weight's first two gradients are 10 and 20. What is $m$ after both, before any correction?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.9 },
    wrong: ["15", "30", "11"],
    explanation: "m = 0.1 × 10 = 1 after the first, and 0.9 × 1 + 0.1 × 20 = 2.9 after the second.",
    hints: ["m starts at 0.", "Each step keeps 0.9 of m and adds 0.1 of the gradient."],
    check: optpy("(lambda m: [m := F(9, 10) * m + F(1, 10) * g for g in (10, 20)][-1])(F(0))"),
  }),
  written({
    id: "adm-correct",
    concept: "opt.adam",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ad-adam",
    prompt: "$\\beta_1 = 0.9$, and after two steps $m = 1.9$. What is $\\hat m$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["19", "1.71", "2.11"],
    explanation: "1 − 0.9² = 0.19, and 1.9/0.19 = 10.",
    hints: ["Divide by 1 − β₁ to the power of the step.", "0.9² = 0.81."],
    check: optpy('F("1.9") / (1 - F(9, 10) ** 2)'),
  }),
  written({
    id: "adm-memory",
    concept: "opt.adam",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ad-adam",
    prompt:
      "A model has 2 billion weights, each stored in 4 bytes. How many billion bytes do Adam's two running means take, stored the same way?",
    question: { kind: "number" },
    key: { kind: "number", value: 16 },
    wrong: ["8", "4", "24"],
    explanation: "Two extra numbers for every weight: 2 × 2 × 4 = 16 billion bytes, twice what the weights take.",
    hints: [
      "How many numbers does Adam keep for each weight, besides the weight?",
      "Leave the weights themselves out.",
    ],
    check: optpy("2 * 2 * 4"),
  }),
  written({
    id: "adm-agree",
    concept: "opt.adam",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ad-adam",
    prompt: "After many steps, which weight does Adam move furthest in one step?",
    question: {
      kind: "choice",
      options: [
        "One whose gradients are all about 1000 but flip sign at random",
        "One whose gradients are all about 1000 half the time and −1000 the other half",
        "One whose gradients are all about 0.001 with the same sign",
        "One whose gradient is always 0",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "Steps depend on how well the gradients agree, not on their size. Gradients of the same sign give m̂/√v̂ near 1, a full step of about η. Flipping ones average to nearly 0.",
    hints: ["The step is η times m̂ over the root of v̂.", "Does the size of the gradients survive that division?"],
  }),
  written({
    id: "adm-uncorrected",
    concept: "opt.adam",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ad-adam",
    prompt:
      "Adam runs with $\\beta_1 = 0.8$, $\\beta_2 = 0.99$, $\\varepsilon = 0$ and $\\eta = 1$, but someone leaves out the bias correction. How long is the first step?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation: "m = 0.2g and v = 0.01g², whose root is 0.1|g|. So the step is 0.2/0.1 = 2, twice what it should be.",
    hints: ["Write m and v in terms of the first gradient.", "Take the root of v, then divide."],
    check: optpy('round(abs(adam([-7], 1, "0.8", "0.99", 0, False)[0]), 9)'),
  }),
  written({
    id: "adm-flip",
    concept: "opt.adam",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "ad-adam",
    prompt:
      "Adam runs with $\\beta_1 = 0.9$, $\\varepsilon = 0$ and $\\eta = 1$. A weight's first two gradients are 5 and −5. How long is the second step? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{19}" },
    explanation:
      "m = 0.9 × 0.5 − 0.5 = −0.05, and m̂ = −0.05/0.19 = −5/19. v̂ is a mean of 25s, so 25, with root 5. The step's length is 1/19.",
    hints: [
      "The corrected mean of squares is easy here: both squares are 25.",
      "For m, take the two steps, then divide by 1 − 0.9².",
    ],
    check: optpyq("abs((F(9, 10) * F(1, 10) * 5 - F(1, 10) * 5) / (1 - F(9, 10) ** 2) / 5)"),
  }),
  written({
    id: "adm-share",
    concept: "opt.adam",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "ad-adam",
    prompt:
      "$\\beta_1 = 0.9$, and a weight's gradients all have mean 100. What is the mean of $m$ after 3 steps, before correction?",
    question: { kind: "number" },
    key: { kind: "number", value: 27.1 },
    explanation: "The mean of m is (1 − 0.9³) × 100 = (1 − 0.729) × 100 = 27.1.",
    hints: [
      "The mean of m falls short of the gradients' mean by a known factor.",
      "The factor is 1 − β₁ to the power 3.",
    ],
    check: optpy("(1 - F(9, 10) ** 3) * 100"),
  }),
  written({
    id: "adm-code",
    concept: "opt.adam",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ad-adam",
    prompt:
      "Define `adam(grad, w, rate, b1, b2, eps, steps)`: `grad` takes a list of weights and returns the list of their gradients. Run `steps` steps of Adam with bias correction from the list `w`, and return the last weights as a new list. Do not change `w`.",
    question: {
      kind: "code",
      fileName: "adam.py",
      starterCode: `import math


def adam(grad, w, rate, b1, b2, eps, steps):
    return list(w)
`,
      tests: `def test_no_steps():
    expect_equal(adam(lambda w: [1.0], [2.0], 0.1, 0.9, 0.999, 1e-8, 0), [2.0])


def test_the_first_step_is_the_rate():
    got = adam(lambda w: [50.0, -0.02], [1.0, 1.0], 0.1, 0.9, 0.999, 0.0, 1)
    expect_close(got[0], 0.9)
    expect_close(got[1], 1.1)


def test_a_steady_gradient_keeps_that_pace():
    expect_close(adam(lambda w: [3.0], [0.0], 0.1, 0.9, 0.999, 0.0, 5)[0], -0.5)


def test_two_steps_on_a_bowl():
    expect_close(adam(lambda w: [w[0]], [1.0], 0.5, 0.5, 0.5, 0.0, 2)[0], 0.028595479208968377)


def test_epsilon_is_outside_the_root():
    expect_close(adam(lambda w: [1.0], [0.0], 1.0, 0.9, 0.999, 1.0, 1)[0], -0.5)


def test_no_gradient_no_move():
    expect_equal(adam(lambda w: [0.0], [4.0], 0.1, 0.9, 0.999, 1e-8, 3), [4.0])


def test_the_start_is_left_alone():
    start = [1.0, 2.0]
    adam(lambda w: w, start, 0.1, 0.9, 0.999, 1e-8, 3)
    expect_equal(start, [1.0, 2.0])
`,
    },
    solution: `import math


def adam(grad, w, rate, b1, b2, eps, steps):
    w = list(w)
    m = [0.0] * len(w)
    v = [0.0] * len(w)
    for t in range(1, steps + 1):
        for i, g in enumerate(grad(list(w))):
            m[i] = b1 * m[i] + (1 - b1) * g
            v[i] = b2 * v[i] + (1 - b2) * g * g
            m_hat = m[i] / (1 - b1 ** t)
            v_hat = v[i] / (1 - b2 ** t)
            w[i] = w[i] - rate * m_hat / (math.sqrt(v_hat) + eps)
    return w
`,
    hints: [
      "Count steps from 1, since the correction divides by 1 − β to the power of the step.",
      "Take the whole gradient before you change any weight.",
    ],
  }),

  // Weight decay, done apart.
  written({
    id: "adw-factor",
    concept: "opt.adamw",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ad-decay",
    prompt:
      "Plain descent with $\\eta = 0.1$ minimises a loss plus the penalty $\\frac{\\lambda}{2}\\|w\\|^2$ with $\\lambda = 0.01$. By what factor does each step shrink the weights, before the loss's own gradient is applied?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.999 },
    wrong: ["0.99", "0.9", "0.89"],
    explanation: "The penalty's gradient is λw, so the step turns w into (1 − ηλ)w = 0.999w.",
    hints: ["What is the gradient of the penalty?", "Collect the terms in w."],
    check: optpy("1 - F(1, 10) * F(1, 100)"),
  }),
  written({
    id: "adw-ignored-l2",
    concept: "opt.adamw",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "ad-decay",
    prompt:
      "A weight is 50 and the loss's gradient for it is 0. Adam, with $\\eta = 0.001$ and $\\varepsilon = 0$, is given the gradient of the loss plus $\\frac{\\lambda}{2}\\|w\\|^2$ with $\\lambda = 0.1$. How far does the first step move the weight?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.001 },
    wrong: ["0.005", "0.1", "0.0001"],
    explanation:
      "Adam sees the gradient 0.1 × 50 = 5, and its first step has length η whatever the gradient. λ has cancelled.",
    hints: ["What gradient does Adam see?", "How long is Adam's first step?"],
    check: optpy("round(adam([0.1 * 50], 0.001)[0], 9)"),
  }),
  written({
    id: "adw-ignored-w",
    concept: "opt.adamw",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ad-decay",
    prompt:
      "A weight is 50 and the loss's gradient for it is 0. How far does one step of AdamW with $\\eta = 0.001$ and $\\lambda = 0.1$ move it?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.005 },
    wrong: ["0.001", "5", "0.05"],
    explanation: "Adam's part of the step is 0. The decay moves the weight by ηλw = 0.001 × 0.1 × 50 = 0.005.",
    hints: ["Which of the two parts of the step is left?", "The decay is ηλw."],
    check: optpy('F("0.001") * F(1, 10) * 50'),
  }),
  written({
    id: "adw-least",
    concept: "opt.adamw",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ad-decay",
    prompt:
      "Adam is given the gradient of the loss plus an L2 penalty. Which weights does the penalty shrink least, for their size?",
    question: {
      kind: "choice",
      options: [
        "Those with small past gradients",
        "Those with large past gradients",
        "Those that are smallest",
        "All by the same factor",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "The penalty's λw is divided by √v̂ with everything else, and √v̂ is largest for weights with large past gradients. AdamW shrinks them all by the same factor.",
    hints: ["What is λw divided by?", "Where is that largest?"],
  }),
  written({
    id: "adw-two",
    concept: "opt.adamw",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ad-decay",
    prompt:
      "AdamW runs with $\\eta = 0.1$ and $\\lambda = 0.5$. A weight of 400 has a loss gradient of 0 throughout. What is it after 2 steps?",
    question: { kind: "number" },
    key: { kind: "number", value: 361 },
    wrong: ["360", "380", "100"],
    explanation: "Each step multiplies it by 1 − 0.05 = 0.95, and 400 × 0.95² = 361.",
    hints: ["With no gradient, only the decay acts.", "Find the factor for one step and apply it twice."],
    check: optpy("400 * (1 - F(1, 10) * F(1, 2)) ** 2"),
  }),
  written({
    id: "adw-step",
    concept: "opt.adamw",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ad-decay",
    prompt:
      "A weight is 2 and its first loss gradient is −3. Take one step of AdamW with $\\eta = 0.1$, $\\lambda = 0.05$ and $\\varepsilon = 0$. What is the weight?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.09 },
    explanation:
      "Adam's first step is −1 before the rate, and the decay is 0.05 × 2 = 0.1. So w = 2 − 0.1 × (−1 + 0.1) = 2.09.",
    hints: ["On the first step, Adam's ratio is the sign of the gradient.", "Add λw to it, then multiply by the rate."],
    check: optpy("round(2 - adam([-3], 0.1)[0] - 0.1 * 0.05 * 2, 9)"),
  }),
  written({
    id: "adw-against",
    concept: "opt.adamw",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ad-decay",
    prompt:
      "A weight is 2 and its first loss gradient is −0.1. Adam, with $\\eta = 0.1$ and $\\varepsilon = 0$, is given the gradient of the loss plus $\\frac{\\lambda}{2}\\|w\\|^2$ with $\\lambda = 0.1$. What is the weight after the first step?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.9 },
    explanation:
      "The gradient Adam sees is −0.1 + 0.1 × 2 = 0.1, which is positive, so the first step takes a full 0.1 off: 1.9. The loss alone would have pushed the weight up.",
    hints: ["Add λw to the loss's gradient first.", "Only the sign of the sum matters for the first step."],
    check: optpy("round(2 - adam([-0.1 + 0.1 * 2], 0.1)[0], 9)"),
  }),
  written({
    id: "adw-half-life",
    concept: "opt.adamw",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ad-decay",
    prompt:
      "AdamW runs with $\\eta = 0.1$ and $\\lambda = 0.1$, and a weight's loss gradient is always 0. After how many steps is the weight first at most half its first size? Use $\\ln 2 \\approx 0.6931$ and $\\ln 0.99 \\approx -0.01005$.",
    question: { kind: "number" },
    key: { kind: "number", value: 69 },
    explanation:
      "The weight is multiplied by 0.99 a step. 0.99^k is at most a half when k is at least 0.6931/0.01005 ≈ 68.97, so 69.",
    hints: ["What is the factor for one step?", "Solve 0.99^k = 0.5 with logarithms, and round up."],
    check: optpy("next(k for k in range(1, 1000) if F(99, 100) ** k <= F(1, 2))"),
  }),
  written({
    id: "adw-code",
    concept: "opt.adamw",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ad-decay",
    prompt:
      "Define `adamw(w, grads, rate, b1, b2, eps, decay)` for a single weight `w`, whose loss gradients are the list `grads`, one a step. Run AdamW with bias correction, and return the list of the weight's values, from `w` itself to the last. The decay uses the weight as it was before the step.",
    question: {
      kind: "code",
      fileName: "adamw.py",
      starterCode: `import math


def adamw(w, grads, rate, b1, b2, eps, decay):
    return [w]
`,
      tests: `def check(got, want):
    expect_equal(len(got), len(want))
    for a, b in zip(got, want):
        expect_close(a, b)


def test_no_gradients():
    check(adamw(3.0, [], 0.1, 0.9, 0.999, 1e-8, 0.1), [3.0])


def test_decay_alone():
    check(adamw(400.0, [0.0, 0.0], 0.1, 0.9, 0.999, 1e-8, 0.5), [400.0, 380.0, 361.0])


def test_no_decay_is_adam():
    check(adamw(1.0, [5.0, 5.0, 5.0], 0.1, 0.9, 0.999, 0.0, 0.0), [1.0, 0.9, 0.8, 0.7])


def test_both_at_once():
    check(adamw(2.0, [-3.0], 0.1, 0.9, 0.999, 0.0, 0.05), [2.0, 2.09])


def test_the_decay_is_not_in_the_means():
    got = adamw(1.0, [1.0, 1.0], 0.1, 0.5, 0.5, 0.0, 1.0)
    check(got, [1.0, 0.8, 0.62])


def test_a_flip_nearly_stops_it():
    got = adamw(0.0, [5.0, -5.0], 1.0, 0.9, 0.999, 0.0, 0.0)
    check(got, [0.0, -1.0, -1.0 + 1 / 19])
`,
    },
    solution: `import math


def adamw(w, grads, rate, b1, b2, eps, decay):
    values = [w]
    m = v = 0.0
    for t, g in enumerate(grads, start=1):
        m = b1 * m + (1 - b1) * g
        v = b2 * v + (1 - b2) * g * g
        step = (m / (1 - b1 ** t)) / (math.sqrt(v / (1 - b2 ** t)) + eps)
        w = w - rate * (step + decay * w)
        values.append(w)
    return values
`,
    hints: [
      "Only the loss's gradient goes into the two running means.",
      "Add the decay to Adam's ratio, and multiply both by the rate.",
    ],
  }),
];
