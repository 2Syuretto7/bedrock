import "server-only";
import { infopy, infopyr } from "@/content/information";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Entropy of continuous variables. */
export const questions = [
  // Differential entropy.
  written({
    id: "dif-unit",
    concept: "info.differential-entropy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ct-differential",
    prompt: "$X$ is uniform on $[4, 5]$. What is its differential entropy $h(X)$, in nats?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["1", "1.609", "0.693"],
    explanation: "The density is 1 on an interval of width 1, so ln (1/f) = ln 1 = 0 everywhere.",
    hints: ["What is the height of the density?", "Where the interval sits does not matter."],
    check: infopy("round(dent(lambda x: 1.0, 4, 5, 6), 9) + 0.0"),
  }),
  written({
    id: "dif-negative",
    concept: "info.differential-entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "ct-differential",
    prompt: "$h(X) = -2$ nats. What does that tell you?",
    question: {
      kind: "choice",
      options: [
        "There is a mistake, since entropy is never negative",
        "$X$ is negative most of the time",
        "$X$ is packed as tightly as a uniform on an interval of width $e^{-2}$",
        "$X$ takes one value for certain",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "A uniform on a width a has h = ln a, so −2 matches a width of e⁻² ≈ 0.135. Differential entropy leaves out the endless bits of precision, so it may be negative.",
    hints: ["Which uniform has this differential entropy?", "What was taken away to get h(X)?"],
  }),
  written({
    id: "dif-scale",
    concept: "info.differential-entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ct-differential",
    prompt: "$h(X) = 1$ nat and $\\ln 5 \\approx 1.609$. What is $h(5X)$, in nats, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.609 },
    wrong: ["5", "1", "1.609"],
    explanation: "Scaling by 5 adds ln 5: 1 + 1.609 = 2.609.",
    hints: ["Stretching X spreads its density out.", "A factor outside becomes a term added."],
    check: infopyr("dent(lambda y: math.exp(-y / 5) / 5, 0, 200)"),
  }),
  written({
    id: "dif-cells",
    concept: "info.differential-entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ct-differential",
    prompt:
      "A sensor's reading is recorded in narrow cells. New hardware makes each cell a quarter as wide. By about how many bits does the entropy of a recorded reading grow?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["4", "0.25", "1"],
    explanation: "Each halving of the cells adds about one bit, and a quarter is two halvings.",
    hints: ["What does halving the cells add?", "How many halvings make a quarter?"],
    check: infopy("round(cells(Phi, -8, 8, 1 / 64) - cells(Phi, -8, 8, 1 / 16), 2)"),
  }),
  written({
    id: "dif-units",
    concept: "info.differential-entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ct-differential",
    prompt:
      "Lengths are changed from metres to centimetres, in the data and in the model alike. Which of these stays the same?",
    question: {
      kind: "choice",
      options: [
        "The differential entropy of the data, $h(X)$",
        "The KL divergence $D(f \\| g)$ of the model from the data",
        "The average of $\\ln\\frac{1}{g(X)}$ over the data",
        "The greatest value of the density $f$",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "Both densities are divided by 100, so their ratio at each point is unchanged, and with it the divergence. The other two entropies each gain ln 100.",
    hints: ["What happens to each density when the unit changes?", "Which quantity uses only a ratio of densities?"],
  }),
  written({
    id: "dif-rate",
    concept: "info.differential-entropy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "ct-differential",
    prompt:
      "An exponential waiting time with rate 1 has $h = 1$ nat. Take $\\ln 4 \\approx 1.386$. What is the differential entropy of one with rate 4, in nats, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.386 },
    explanation: "A rate of 4 means waits a quarter as long: X/4. So h = 1 + ln ¼ = 1 − 1.386 = −0.386.",
    hints: [
      "How does a wait with rate 4 compare with one of rate 1?",
      "Scaling by a adds ln a, which may be negative.",
    ],
    check: infopyr("dent(lambda x: 4 * math.exp(-4 * x), 0, 12)"),
  }),
  written({
    id: "dif-record",
    concept: "info.differential-entropy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "ct-differential",
    prompt:
      "$X$ is uniform on $[0, 8]$, and only the cell of width $\\frac1{16}$ that it falls in is recorded. What is the entropy of the record, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation:
      "There are 8 × 16 = 128 equally likely cells, and log₂ 128 = 7: 3 bits for the width, 4 for the precision.",
    hints: ["How many cells are there?", "They are equally likely."],
    check: infopy("cells(lambda x: x / 8, 0, 8, 1 / 16)"),
  }),
  written({
    id: "dif-ramp",
    concept: "info.differential-entropy",
    mode: "reasoning",
    difficulty: 1,
    seconds: 130,
    slot: "ct-differential",
    prompt:
      "$X$ has density $f(x) = 2x$ on $[0, 1]$. You are given $\\int_0^1 2x\\ln x\\,dx = -\\frac12$ and $\\ln 2 \\approx 0.693$. What is $h(X)$ in nats, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: -0.193 },
    explanation: "h = −∫ 2x (ln 2 + ln x) dx = −ln 2 + ½ ≈ −0.193. It is below 0, the value for the uniform on [0, 1].",
    hints: ["Split ln (2x) into two parts.", "The first part is a constant times the whole area, 1."],
    check: infopyr("dent(lambda x: 2 * x, 0, 1, 14)"),
  }),
  written({
    id: "dif-code",
    concept: "info.differential-entropy",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ct-differential",
    prompt:
      "Define `differential_entropy(f, a, b, n)`: the differential entropy in nats of the density `f`, which is 0 outside `[a, b]`. Cut `[a, b]` into `n` equal cells, take the height at the middle of each, and add up. Skip cells where the density is 0.",
    question: {
      kind: "code",
      fileName: "differential_entropy.py",
      starterCode: `import math


def differential_entropy(f, a, b, n):
    return 0.0
`,
      tests: `import math


def test_a_wide_uniform():
    expect_close(differential_entropy(lambda x: 0.125, 2, 10, 50), 2.0794415417, 1e-9)


def test_a_narrow_uniform_is_negative():
    expect_close(differential_entropy(lambda x: 4.0, 0, 0.25, 10), -1.3862943611, 1e-9)


def test_an_exponential():
    expect_close(differential_entropy(lambda x: math.exp(-x), 0, 40, 40000), 1.0, 1e-5)


def test_a_standard_normal():
    f = lambda x: math.exp(-x * x / 2) / math.sqrt(2 * math.pi)
    expect_close(differential_entropy(f, -10, 10, 2000), 1.4189385332, 1e-6)


def test_a_density_with_a_gap():
    f = lambda x: 0.5 if x < 1 or x >= 2 else 0.0
    expect_close(differential_entropy(f, 0, 3, 300), 0.6931471806, 1e-9)


def test_a_ramp():
    expect_close(differential_entropy(lambda x: 2 * x, 0, 1, 20000), -0.1931471806, 1e-6)
`,
    },
    solution: `import math


def differential_entropy(f, a, b, n):
    width = (b - a) / n
    total = 0.0
    for i in range(n):
        y = f(a + (i + 0.5) * width)
        if y > 0:
            total -= y * math.log(y) * width
    return total
`,
    hints: ["The middle of cell i is at a + (i + 0.5) times the width.", "Each cell adds −y ln y times its width."],
  }),

  // The normal has the most.
  written({
    id: "nor-double",
    concept: "info.normal-entropy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ct-normal",
    prompt: "A normal's standard deviation is doubled. By how many bits does its differential entropy grow?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0.5", "4"],
    explanation: "Doubling σ scales X by 2, which adds log₂ 2 = 1 bit.",
    hints: ["Doubling σ is the same as scaling the variable.", "Scaling by a adds the log of a."],
    check: infopy("round((dent(npdf(0, 2), -24, 24) - dent(npdf(0, 1), -12, 12)) / math.log(2), 8)"),
  }),
  written({
    id: "nor-greatest",
    concept: "info.normal-entropy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ct-normal",
    prompt: "All four of these have mean 0 and variance 1. Which has the greatest differential entropy?",
    question: {
      kind: "choice",
      options: [
        "A uniform on an interval around 0",
        "Two narrow bells, one near $-1$ and one near 1",
        "An exponential, moved to have mean 0",
        "The standard normal",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation: "Among all densities with a given variance the normal has the most, about 1.419 nats when it is 1.",
    hints: ["The variance is the only thing they share.", "Which shape does the theorem name?"],
  }),
  written({
    id: "nor-shift",
    concept: "info.normal-entropy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "ct-normal",
    prompt:
      "A normal with mean 3 and variance 1 has a differential entropy of 1.419 nats. What is that of a normal with mean 50 and variance 1, in nats?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.419 },
    wrong: ["23.65", "4.232", "48.419"],
    explanation: "Moving a density along does not change its heights, so the entropy stays at 1.419.",
    hints: ["What does the mean do to the shape of the density?", "Look at ½ ln(2πeσ²). Is the mean in it?"],
    check: infopyr("dent(npdf(50, 1), 38, 62)"),
  }),
  written({
    id: "nor-range",
    concept: "info.normal-entropy",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "ct-normal",
    prompt:
      "$X$ has variance 1 and its density is not normal. The normal with variance 1 has 1.419 nats. What can $h(X)$ be?",
    question: {
      kind: "choice",
      options: [
        "Anything below 1.419, however far below",
        "Anything from 0 up to 1.419",
        "Anything above 1.419",
        "Only 1.419, since the variance decides it",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "The normal has the most, so h(X) is below 1.419. There is no floor: two very narrow bells at −1 and 1 have variance near 1 and an entropy as negative as you like.",
    hints: ["The theorem gives one side.", "Make the density out of two very thin spikes at −1 and 1."],
  }),
  written({
    id: "nor-gap",
    concept: "info.normal-entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ct-normal",
    prompt:
      "A uniform with variance 1 has $h = 1.242$ nats, and the normal $g$ with the same mean and variance has 1.419. What is the divergence $D(f \\| g)$ of that normal from the uniform $f$, in nats?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.177 },
    wrong: ["2.661", "1.242", "0.875"],
    explanation:
      "The average of ln (1/g) over f depends only on the mean and the variance, so it is 1.419. Taking away h(X) = 1.242 leaves 0.177.",
    hints: [
      "What is the average of ln (1/g) over f, when both share mean and variance?",
      "The divergence is that average less h(X).",
    ],
    check: infopyr("round(dent(npdf(0, 1), -12, 12), 3) - round(math.log(math.sqrt(12)), 3)"),
  }),
  written({
    id: "nor-nine",
    concept: "info.normal-entropy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "ct-normal",
    prompt:
      "The standard normal has $h \\approx 1.419$ nats, and $\\ln 3 \\approx 1.099$. What is the differential entropy of a normal with variance 9, in nats, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.518 },
    explanation:
      "Its standard deviation is 3, so it is 3 times a standard normal, plus a shift: 1.419 + 1.099 = 2.518.",
    hints: ["What is its standard deviation?", "Scaling by a adds ln a."],
    check: infopyr("dent(npdf(0, 3), -36, 36)"),
  }),
  written({
    id: "nor-sum",
    concept: "info.normal-entropy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 85,
    slot: "ct-normal",
    prompt:
      "$X$ and $Z$ are independent normals with variances 9 and 16. Take $\\ln\\frac53 \\approx 0.511$. By how many nats is $h(X + Z)$ greater than $h(X)$, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.511 },
    explanation:
      "Variances add, so X + Z is normal with variance 25. Its standard deviation is 5 against 3, and the entropy grows by ln (5/3) ≈ 0.511.",
    hints: ["What is the law of X + Z?", "Compare the standard deviations, not the variances."],
    check: infopyr("dent(npdf(0, 5), -60, 60) - dent(npdf(0, 3), -36, 36)"),
  }),
  written({
    id: "nor-zero",
    concept: "info.normal-entropy",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ct-normal",
    prompt:
      "For which variance does a normal have a differential entropy of 0? Take $2\\pi e \\approx 17.08$, and give the variance to 3 decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 0.059 },
    explanation: "½ ln(2πeσ²) = 0 needs 2πeσ² = 1, so σ² = 1/17.08 ≈ 0.059.",
    hints: ["When is a logarithm 0?", "Solve for σ²."],
    check: infopyr("math.exp(-2 * dent(npdf(0, 1), -12, 12))"),
  }),
  written({
    id: "nor-prove",
    concept: "info.normal-entropy",
    mode: "reasoning",
    difficulty: 1,
    slot: "ct-prove",
    ...proof(
      "Let $X \\ge 0$ have density $f$ and mean $m > 0$, and let $g(x) = \\frac1m e^{-x/m}$ for $x \\ge 0$, the exponential density with the same mean. Prove that $h(X) \\le 1 + \\ln m$, with equality only when $f = g$. You may use Gibbs' inequality for densities, $D(f \\| g) \\ge 0$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Compares f with g through D(f‖g), as in the proof for the normal, rather than computing h(X) directly.",
            concepts: ["info.normal-entropy", "info.kl"],
          },
          {
            criterion: "justified",
            guide:
              "Works out ln 1/g(x) = ln m + x/m and averages it over f to 1 + ln m, saying that only the mean of f and its total area 1 are used.",
            concepts: ["info.differential-entropy", "prob.densities"],
          },
          {
            criterion: "conclusion",
            guide: "Writes D(f‖g) = 1 + ln m − h(X) ≥ 0, which is the claim.",
            concepts: ["info.normal-entropy"],
          },
          {
            criterion: "cases",
            guide: "Settles equality: D(f‖g) = 0 only for f = g, and then h(X) = 1 + ln m is reached.",
            concepts: ["info.kl"],
          },
        ],
        solution: [
          "For $x \\ge 0$, $\\ln\\frac{1}{g(x)} = \\ln m + \\frac xm$.",
          "Average over $f$, which has total area 1 and mean $m$: $\\int_0^\\infty f(x)\\ln\\frac{1}{g(x)}\\,dx = \\ln m + \\frac mm = 1 + \\ln m$.",
          "Now $D(f \\| g) = \\int f\\ln\\frac{1}{g}\\,dx - \\int f\\ln\\frac{1}{f}\\,dx = 1 + \\ln m - h(X)$.",
          "By Gibbs' inequality this is at least 0, so $h(X) \\le 1 + \\ln m$.",
          "Equality means $D(f \\| g) = 0$, which happens only for $f = g$. For $f = g$ the average in the second line is $h(X)$ itself, so the bound is reached. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "ln(1/g(x)) = ln m + x/m for x ≥ 0.",
              "Its average over f is ln m + E[X]/m = ln m + 1, because f integrates to 1 and has mean m.",
              "D(f‖g) = ∫ f ln(1/g) − ∫ f ln(1/f) = 1 + ln m − h(X) ≥ 0, so h(X) ≤ 1 + ln m.",
              "Equality needs D(f‖g) = 0, that is f = g, and then h(X) = 1 + ln m.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2, cases: 2 },
            failsAt: null,
          },
          {
            label: "equality left out",
            answer: [
              "Since ln(1/g) = ln m + x/m, averaging over f gives ln m + 1, as the mean of f is m.",
              "Subtracting h(X) gives D(f‖g), which is at least 0 by Gibbs.",
              "So h(X) ≤ 1 + ln m.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2, cases: 0 },
            failsAt: null,
          },
          {
            label: "only computes the exponential's entropy",
            answer: [
              "The exponential has h = ∫ g (ln m + x/m) dx = 1 + ln m.",
              "Any other density is less spread out than the exponential.",
              "So its entropy is smaller.",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, conclusion: 0, cases: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Copy the proof for the normal, with the exponential in its place.",
          "What is the average of ln (1/g) over f? Which fact about f does it use?",
        ],
      },
    ),
  }),

  // Two normals.
  written({
    id: "nkl-means",
    concept: "info.normal-kl",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "ct-kl",
    prompt:
      "Two normals have variance 1, and their means are 3 apart. What is the KL divergence of one from the other, in nats?",
    question: { kind: "number" },
    key: { kind: "number", value: 4.5 },
    wrong: ["9", "3", "1.5"],
    explanation: "With equal variances it is (μ₁ − μ₂)²/(2σ²) = 9/2 = 4.5, the same both ways round.",
    hints: ["With equal variances only the means matter.", "Square the gap, then divide by twice the variance."],
    check: infopy("round(dkl(npdf(3, 1), npdf(0, 1), -10, 16), 7)"),
  }),
  written({
    id: "nkl-squares",
    concept: "info.normal-kl",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "ct-kl",
    prompt:
      "A network predicts the mean of a normal whose variance is fixed, and is trained by maximum likelihood. Which familiar loss is that the same as?",
    question: {
      kind: "choice",
      options: ["Mean absolute error", "Mean squared error", "Classification accuracy", "Cross-entropy over classes"],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "With a fixed variance, −ln g(x) is a constant plus (x − μ)²/(2σ²). Making the average least is making the squared error least.",
    hints: ["Write down −ln of the normal density.", "Which part of it does the prediction change?"],
  }),
  written({
    id: "nkl-collapse",
    concept: "info.normal-kl",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "ct-kl",
    prompt:
      "In a variational autoencoder the divergence of the code from the standard normal has fallen to exactly 0 for every input. What has happened?",
    question: {
      kind: "choice",
      options: [
        "The model has reached the best loss possible",
        "Each input has a code of its own, with no noise",
        "Every input gets the same code distribution, so the code says nothing about the input",
        "The decoder copies its input perfectly",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "A divergence of 0 means that the encoder gives the standard normal whatever comes in. A code with the same law for every input carries no information about it.",
    hints: ["When is a KL divergence exactly 0?", "Then what does the encoder output for each input?"],
  }),
  written({
    id: "nkl-sure",
    concept: "info.normal-kl",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 70,
    slot: "ct-kl",
    prompt:
      "The truth $f$ has mean 0 and standard deviation 2, and a model $g$ has mean 0 and standard deviation 1. Both are normal, and $\\ln 2 \\approx 0.693$. What is $D(f \\| g)$ in nats, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.807 },
    wrong: ["0.318", "2.193", "1.307"],
    explanation: "ln (1/2) + 4/2 − ½ = −0.693 + 2 − 0.5 = 0.807. The other way round it is 0.318.",
    hints: [
      "Which standard deviation goes under the 2 in the formula: the model's or the truth's?",
      "ln (σ₂/σ₁) is negative here.",
    ],
    check: infopyr("dkl(npdf(0, 2), npdf(0, 1), -24, 24)"),
  }),
  written({
    id: "nkl-coordinates",
    concept: "info.normal-kl",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ct-kl",
    prompt:
      "Two normal distributions on vectors with 10 independent coordinates differ by 0.2 nats in each coordinate. What is the KL divergence between them, in nats?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["0.2", "0.02", "10.2"],
    explanation: "The densities multiply over independent coordinates, so the logs of the ratios add: 10 × 0.2 = 2.",
    hints: ["How does the density of a vector with independent coordinates split?", "The log of a product is a sum."],
    check: infopy('sum(num("0.2") for _ in range(10))'),
  }),
  written({
    id: "nkl-standard",
    concept: "info.normal-kl",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 95,
    slot: "ct-kl",
    prompt:
      "What is the KL divergence $D(f \\| g)$ when $f$ is normal with mean 1 and variance 4, and $g$ is the standard normal? Take $\\ln 4 \\approx 1.386$, and answer in nats to 3 decimal places.",
    question: { kind: "number" },
    key: { kind: "number", value: 1.307 },
    explanation: "½ (μ² + σ² − 1 − ln σ²) = ½ (1 + 4 − 1 − 1.386) = 1.307.",
    hints: ["Use the form for a divergence from the standard normal.", "ln σ² uses the variance, 4."],
    check: infopyr("dkl(npdf(1, 2), npdf(0, 1), -23, 25)"),
  }),
  written({
    id: "nkl-bits",
    concept: "info.normal-kl",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "ct-kl",
    prompt:
      "Two normals both have variance 4, and means 4 apart. One nat is about 1.443 bits. What is the KL divergence between them in bits, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.89 },
    explanation: "4²/(2 × 4) = 2 nats, and 2 × 1.443 = 2.886, which is 2.89 bits.",
    hints: ["With equal variances only the gap in the means counts.", "Then change nats into bits."],
    check: infopyr("dkl(npdf(4, 2), npdf(0, 2), -20, 28) / math.log(2)", 2),
  }),
  written({
    id: "nkl-narrow-model",
    concept: "info.normal-kl",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "ct-kl",
    prompt:
      "Data follow the standard normal $f$. A model $g$ is normal with mean 0 and variance $\\frac12$. Take $\\ln 2 \\approx 0.693$. What is $D(f \\| g)$ in nats, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.153 },
    explanation: "ln (σ₂/σ₁) = −½ ln 2 = −0.3466, and 1/(2 × ½) = 1. So D = −0.3466 + 1 − 0.5 ≈ 0.153.",
    hints: [
      "ln of a standard deviation is half the ln of the variance.",
      "The second term divides by twice the model's variance.",
    ],
    check: infopyr("dkl(npdf(0, 1), npdf(0, math.sqrt(0.5)), -12, 12)"),
  }),
  written({
    id: "nkl-code",
    concept: "info.normal-kl",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "ct-kl",
    prompt:
      "An encoder gives each coordinate of a code a normal, as a list `mu` of means and a list `log_var` of the logarithms of the variances, $\\ln\\sigma^2$. Define `code_cost(mu, log_var)`: the KL divergence of those independent normals from standard normals, in nats, added over the coordinates.",
    question: {
      kind: "code",
      fileName: "code_cost.py",
      starterCode: `import math


def code_cost(mu, log_var):
    return 0.0
`,
      tests: `import math


def test_standard_normals_cost_nothing():
    expect_close(code_cost([0.0, 0.0, 0.0], [0.0, 0.0, 0.0]), 0.0, 1e-12)


def test_a_moved_mean():
    expect_close(code_cost([3.0], [0.0]), 4.5, 1e-9)


def test_a_wider_normal():
    expect_close(code_cost([1.0], [math.log(4)]), 1.3068528194, 1e-9)


def test_a_narrow_normal():
    expect_close(code_cost([0.0], [math.log(0.01)]), 1.8075850930, 1e-9)


def test_coordinates_add():
    expect_close(code_cost([1.0, -2.0], [0.0, 0.0]), 2.5, 1e-9)


def test_an_empty_code():
    expect_close(code_cost([], []), 0.0, 1e-12)
`,
    },
    solution: `import math


def code_cost(mu, log_var):
    return sum((0.5 * (m * m + math.exp(v) - 1 - v) for m, v in zip(mu, log_var)), 0.0)
`,
    hints: ["The variance is math.exp of its logarithm.", "Find the cost of one coordinate, then add."],
  }),
];
