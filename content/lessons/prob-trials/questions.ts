import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const F = "__import__('fractions').Fraction";
const PRODUCT = "__import__('itertools').product";
const COMB = "__import__('math').comb";
const AS_FRACTION = "Give it as a fraction.";

/** The questions written for Repeated trials and expected value, each served as written. */
export const questions = [
  // Exactly k successes in n trials.
  written({
    id: "bt-two-sixes",
    concept: "prob.binomial-trials",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "bt-exactly",
    prompt: `A fair die is thrown 5 times. What is the probability of exactly two sixes? ${AS_FRACTION}`,
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{625}{3888}", form: "number" },
    wrong: ["\\frac{125}{7776}", "\\frac{1}{36}", "\\frac{2}{5}"],
    explanation:
      "One order, such as two sixes then three misses, has chance (1/6)² × (5/6)³ = 125/7776, and there are C(5, 2) = 10 orders: 10 × 125/7776 = 1250/7776 = 625/3888.",
    hints: ["What is the chance of one particular order of two sixes and three misses?", "How many orders are there?"],
    check: `${F}(len([t for t in ${PRODUCT}(range(1, 7), repeat=5) if t.count(6) == 2]), 6 ** 5)`,
  }),
  written({
    id: "bt-orders",
    concept: "prob.binomial-trials",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "bt-exactly",
    prompt: "A coin is tossed 7 times. How many of the possible runs of heads and tails have exactly 3 heads?",
    question: { kind: "number" },
    key: { kind: "number", value: 35 },
    wrong: ["21", "210", "7"],
    explanation:
      "A run with exactly 3 heads is fixed by choosing which 3 of the 7 tosses are heads: C(7, 3) = 35. The order of choosing does not matter, so it is not 7 × 6 × 5 = 210.",
    hints: ["Which tosses are the heads? Choose them."],
    check: `len([t for t in ${PRODUCT}('HT', repeat=7) if t.count('H') == 3])`,
  }),
  written({
    id: "bt-no-seed",
    concept: "prob.binomial-trials",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "bt-exactly",
    prompt:
      "Each seed in a packet grows with probability 0.9, whatever the others do. 3 seeds are planted. What is the probability that none of them grows?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.001 },
    wrong: ["0.1", "0.3", "0.729"],
    explanation:
      "Each seed fails to grow with probability 1 − 0.9 = 0.1, and the seeds are independent: 0.1 × 0.1 × 0.1 = 0.001.",
    hints: ["What is the chance that one seed does not grow?"],
    check: "round(0.1 ** 3, 10)",
  }),
  written({
    id: "bt-all-penalties",
    concept: "prob.binomial-trials",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "bt-exactly",
    prompt:
      "A footballer scores each penalty with probability 0.8, whatever happened before, and takes 3. What is the probability that all 3 are scored?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.512 },
    wrong: ["0.8", "0.008", "0.64"],
    explanation: "All three must be scored, each with chance 0.8, independently: 0.8 × 0.8 × 0.8 = 0.512.",
    hints: ["Multiply the chances of the three penalties."],
    check: "round(0.8 ** 3, 10)",
  }),
  written({
    id: "bt-exactly-one",
    concept: "prob.binomial-trials",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "bt-exactly",
    prompt:
      "A machine jams on any one day with probability 0.3, independently of other days. What is the probability that it jams on exactly one of 3 days?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.441 },
    wrong: ["0.147", "0.3", "0.9"],
    explanation:
      "Jamming on one given day and not the other two has chance 0.3 × 0.7 × 0.7 = 0.147, and the jam can fall on any of the 3 days: 3 × 0.147 = 0.441.",
    hints: ["What is the chance of a jam on the first day only?", "On how many different days can the one jam fall?"],
    check: `round(${COMB}(3, 1) * 0.3 * 0.7 ** 2, 10)`,
  }),
  written({
    id: "bt-likeliest",
    concept: "prob.binomial-trials",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bt-exactly",
    prompt:
      "A bent coin lands heads with probability 0.3. It is tossed 10 times. Which number of heads is the likeliest?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The chances of 2, 3 and 4 heads are C(10, 2) × 0.3² × 0.7⁸ ≈ 0.233, C(10, 3) × 0.3³ × 0.7⁷ ≈ 0.267 and C(10, 4) × 0.3⁴ × 0.7⁶ ≈ 0.200, and the bars fall away on either side, so 3 heads is the likeliest, which is also 10 × 0.3.",
    hints: [
      "Work out the chances of 2, 3 and 4 heads and compare them.",
      "Where would you expect the tallest bar, from the number of tosses and the chance?",
    ],
    check: `max(range(11), key=lambda k: ${COMB}(10, k) * 0.3 ** k * 0.7 ** (10 - k))`,
  }),
  written({
    id: "bt-rain",
    concept: "prob.binomial-trials",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "bt-cumulative",
    prompt:
      "On each day of a 3-day trip it rains with probability 0.3, whatever the other days do. What is the probability that it rains on at least one day?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.657 },
    explanation:
      "At least one rainy day is everything except no rain at all. No rain has chance 0.7³ = 0.343, so at least one has 1 − 0.343 = 0.657.",
    hints: ["What is the only way not to have at least one rainy day?"],
    check: "round(1 - 0.7 ** 3, 10)",
  }),
  written({
    id: "bt-at-most-one",
    concept: "prob.binomial-trials",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "bt-cumulative",
    prompt: `A fair coin is tossed 6 times. What is the probability of at most one head? ${AS_FRACTION}`,
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{7}{64}", form: "number" },
    explanation:
      "At most one head is no heads or exactly one. No heads has chance 1/64 and exactly one has C(6, 1)/64 = 6/64, so together 7/64.",
    hints: ["At most one means 0 or 1.", "Each of the 64 runs of six tosses has the same chance."],
    check: `${F}(len([t for t in ${PRODUCT}('HT', repeat=6) if t.count('H') <= 1]), 64)`,
  }),
  written({
    id: "bt-enough-shots",
    concept: "prob.binomial-trials",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "bt-cumulative",
    prompt:
      "Each shot at a target hits with probability 0.4, independently. What is the smallest number of shots for which the probability of at least one hit is more than 0.95?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    explanation:
      "At least one hit in n shots has chance 1 − 0.6ⁿ, which is above 0.95 when 0.6ⁿ is below 0.05. 0.6⁵ = 0.07776 is not, but 0.6⁶ = 0.046656 is, so 6 shots. By logarithms, n > log 0.05 ÷ log 0.6 ≈ 5.86.",
    hints: ["Work with the chance of missing every time.", "For which n is 0.6ⁿ below 0.05?"],
    check: "next(n for n in range(1, 100) if 1 - 0.6 ** n > 0.95)",
  }),
  written({
    id: "bt-ratio-proof",
    concept: "prob.binomial-trials",
    mode: "reasoning",
    difficulty: 1.5,
    slot: "tr-prove",
    ...proof(
      "Let $P(k) = \\binom{n}{k} p^k (1 - p)^{n-k}$ be the probability of exactly $k$ successes in $n$ independent trials with probability $p$ each, where $0 < p < 1$. Prove that for $k = 0, 1, \\ldots, n - 1$, $\\dfrac{P(k + 1)}{P(k)} = \\dfrac{(n - k)\\,p}{(k + 1)(1 - p)}$.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide:
              "Writes out P(k + 1) = C(n, k + 1) p^(k+1) (1 − p)^(n−k−1) and P(k) from the formula, and notes that P(k) is not 0, as 0 < p < 1.",
            concepts: ["prob.binomial-trials"],
          },
          {
            criterion: "justified",
            guide:
              "Shows C(n, k + 1)/C(n, k) = (n − k)/(k + 1) from the factorial formula, cancelling n!, k!/(k + 1)! = 1/(k + 1) and (n − k)!/(n − k − 1)! = n − k, and divides the powers of p and of 1 − p.",
            concepts: ["count.combinations", "ex.laws"],
          },
          {
            criterion: "conclusion",
            guide: "Multiplies the three ratios to reach (n − k)p over (k + 1)(1 − p), for every k from 0 to n − 1.",
          },
        ],
        solution: [
          "By the formula, $P(k + 1) = \\binom{n}{k+1} p^{k+1} (1 - p)^{n-k-1}$ and $P(k) = \\binom{n}{k} p^k (1 - p)^{n-k}$, which is not 0 as $0 < p < 1$.",
          "$\\binom{n}{k+1} \\big/ \\binom{n}{k} = \\dfrac{n!}{(k+1)!\\,(n-k-1)!} \\cdot \\dfrac{k!\\,(n-k)!}{n!} = \\dfrac{k!}{(k+1)!} \\cdot \\dfrac{(n-k)!}{(n-k-1)!} = \\dfrac{n-k}{k+1}$.",
          "$p^{k+1} / p^k = p$, and $(1 - p)^{n-k-1} / (1 - p)^{n-k} = \\dfrac{1}{1 - p}$.",
          "Multiplying the three, $\\dfrac{P(k+1)}{P(k)} = \\dfrac{(n - k)\\,p}{(k + 1)(1 - p)}$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "P(k + 1) = C(n, k + 1) p^(k+1) (1 − p)^(n−k−1) and P(k) = C(n, k) p^k (1 − p)^(n−k), and P(k) > 0 since 0 < p < 1.",
              "C(n, k + 1)/C(n, k) = n!/((k + 1)!(n − k − 1)!) × k!(n − k)!/n! = (n − k)/(k + 1), since (k + 1)! = (k + 1)k! and (n − k)! = (n − k)(n − k − 1)!.",
              "The powers give p^(k+1)/p^k = p and (1 − p)^(n−k−1)/(1 − p)^(n−k) = 1/(1 − p).",
              "So P(k + 1)/P(k) = (n − k)p/((k + 1)(1 − p)).",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right, with the factorials not shown",
            answer: [
              "P(k + 1)/P(k) = [C(n, k + 1)/C(n, k)] × [p^(k+1)/p^k] × [(1 − p)^(n−k−1)/(1 − p)^(n−k)].",
              "C(n, k + 1)/C(n, k) = (n − k)/(k + 1), the other two are p and 1/(1 − p).",
              "So the ratio is (n − k)p/((k + 1)(1 − p)).",
            ].join("\n"),
            scores: { definitions: 1, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "checks one case",
            answer: [
              "Take n = 4, k = 1 and p = 1/2.",
              "P(2) = 6/16 and P(1) = 4/16, so P(2)/P(1) = 3/2.",
              "The formula gives (4 − 1)(1/2)/((2)(1/2)) = 3/2, so it is true.",
            ].join("\n"),
            scores: { definitions: 1, justified: 0, conclusion: 0 },
            failsAt: 3,
            failure: "quantifier-slip",
          },
          {
            label: "the ratio of choices upside down",
            answer: [
              "P(k + 1)/P(k) = [C(n, k + 1)/C(n, k)] × p/(1 − p).",
              "C(n, k + 1)/C(n, k) = (k + 1)/(n − k), as one more is chosen.",
              "So P(k + 1)/P(k) = (k + 1)p/((n − k)(1 − p)).",
            ].join("\n"),
            scores: { definitions: 1, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "Write both chances out and divide them part by part: the choices, the powers of p, and the powers of 1 − p.",
          "Write C(n, k + 1) and C(n, k) with factorials and cancel what you can.",
        ],
      },
    ),
  }),

  // Expected value.
  written({
    id: "ev-spinner",
    concept: "prob.expected-value",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "ev-mean",
    prompt:
      "A spinner shows 1 with probability 0.5, 2 with probability 0.3 and 5 with probability 0.2. What is the expected value of the number it shows?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.1 },
    wrong: ["2.67", "8", "1"],
    explanation:
      "Weight each value by its chance and add: 1 × 0.5 + 2 × 0.3 + 5 × 0.2 = 0.5 + 0.6 + 1 = 2.1. The plain average of 1, 2 and 5 ignores the chances.",
    hints: ["Multiply each value by its chance."],
    check: "round(1 * 0.5 + 2 * 0.3 + 5 * 0.2, 10)",
  }),
  written({
    id: "ev-six-game",
    concept: "prob.expected-value",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "ev-mean",
    prompt:
      "You pay ₹10 to throw a fair die and win ₹30 if it shows a 6, and nothing otherwise. What is your expected gain per game, in rupees, after paying?",
    question: { kind: "number" },
    key: { kind: "number", value: -5 },
    wrong: ["5", "20", "-10"],
    explanation:
      "The expected prize is 30 × 1/6 = 5 rupees, and every game costs 10, so the expected gain is 5 − 10 = −5: you lose ₹5 a game on average.",
    hints: ["Find the expected prize first, then take off the stake."],
    check: `int(${F}(30, 6) - 10)`,
  }),
  written({
    id: "ev-high-throws",
    concept: "prob.expected-value",
    mode: "fluency",
    difficulty: -1,
    seconds: 25,
    slot: "ev-linear",
    prompt: "A fair die is thrown 30 times. What is the expected number of throws that show a 5 or a 6?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["5", "15", "20"],
    explanation: "Each throw shows a 5 or a 6 with chance 2/6 = 1/3, so 30 trials expect 30 × 1/3 = 10 of them, by np.",
    hints: ["What is p for one throw?"],
    check: `int(30 * ${F}(2, 6))`,
  }),
  written({
    id: "ev-two-dice",
    concept: "prob.expected-value",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "ev-linear",
    prompt: "Two fair dice are thrown. What is the expected value of their total?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["3.5", "12", "6"],
    explanation: "Each die has expected value (1 + 2 + 3 + 4 + 5 + 6)/6 = 3.5, and expected values add: 3.5 + 3.5 = 7.",
    hints: ["What is the expected value of one die?", "Expected values add."],
    check: `int(${F}(sum(a + b for a in range(1, 7) for b in range(1, 7)), 36))`,
  }),
  written({
    id: "ev-scaled",
    concept: "prob.expected-value",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 25,
    slot: "ev-linear",
    prompt: "A quantity $X$ has $E(X) = 4$. What is $E(3X - 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["12", "6", "14"],
    explanation: "E(aX + b) = aE(X) + b, so E(3X − 2) = 3 × 4 − 2 = 10.",
    hints: ["Scaling multiplies the expected value, and shifting adds to it."],
    check: "3 * 4 - 2",
  }),
  written({
    id: "ev-fair-square",
    concept: "prob.expected-value",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ev-mean",
    prompt: `A fair die is thrown, and you win, in rupees, the square of the number it shows. What stake, in rupees, makes the game fair? ${AS_FRACTION}`,
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{91}{6}", form: "number" },
    explanation:
      "A game is fair when the stake equals the expected prize: (1 + 4 + 9 + 16 + 25 + 36) × 1/6 = 91/6, about ₹15.17. It is not 3.5², which is 12.25.",
    hints: ["Fair means the expected gain, prize less stake, is 0.", "Each square comes up with chance 1/6."],
    check: `${F}(sum(k * k for k in range(1, 7)), 6)`,
  }),
  written({
    id: "ev-missing-chance",
    concept: "prob.expected-value",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "ev-mean",
    prompt: "A quantity $X$ takes only the values 0, 1 and 2. $P(X = 0) = 0.5$ and $E(X) = 0.9$. What is $P(X = 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.4 },
    explanation:
      "Call P(X = 1) = a and P(X = 2) = b. The chances add up to 1, so a + b = 0.5, and E(X) = a + 2b = 0.9. Taking the first from the second, b = 0.4 (and a = 0.1).",
    hints: [
      "Call the two unknown chances a and b.",
      "One equation comes from the chances adding up to 1, the other from E(X).",
    ],
    check: "round(0.9 - 0.5, 10)",
  }),
  written({
    id: "ev-insurance",
    concept: "prob.expected-value",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "ev-mean",
    prompt:
      "An insurer sells a policy that pays ₹50,000 if a phone is stolen within a year, which happens to 2 phones in 100. What price, in rupees, gives the insurer an expected profit of ₹200 on each policy?",
    question: { kind: "number" },
    key: { kind: "number", value: 1200 },
    explanation:
      "The expected payout is 50,000 × 0.02 = 1,000 rupees a policy. Profit is price less payout, so the price must be 1,000 + 200 = 1,200.",
    hints: ["What does the insurer expect to pay out on one policy?"],
    check: "50000 * 2 // 100 + 200",
  }),
  written({
    id: "ev-dice-pay",
    concept: "prob.expected-value",
    mode: "reasoning",
    difficulty: 1,
    seconds: 75,
    slot: "ev-linear",
    prompt:
      "You throw two fair dice and are paid ₹5 for each point on them together, less a fee of ₹20. What do you expect to be paid, in rupees?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    explanation:
      "The total T has E(T) = 3.5 + 3.5 = 7, as expected values add. You are paid 5T − 20, so E(5T − 20) = 5 × 7 − 20 = 15.",
    hints: ["What is the expected total of two dice?", "Then scale and shift it."],
    check: `int(${F}(sum(5 * (a + b) - 20 for a in range(1, 7) for b in range(1, 7)), 36))`,
  }),
  written({
    id: "ev-linear-proof",
    concept: "prob.expected-value",
    mode: "reasoning",
    difficulty: 1,
    slot: "tr-prove",
    ...proof(
      "Let $X$ be a quantity decided by an experiment, and $a$ and $b$ numbers. Prove that $E(aX + b) = aE(X) + b$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Writes E(aX + b) as a sum over outcomes, Σ (aX(s) + b) P(s), or over the values of X, Σ (ax + b) P(X = x), so that it can be split.",
            concepts: ["prob.expected-value"],
          },
          {
            criterion: "justified",
            guide:
              "Splits the sum into a Σ X(s)P(s) + b Σ P(s), taking the constants out, and says why Σ P(s) = 1: the chances of all the outcomes add up to 1.",
            concepts: ["seq.sum-rules", "prob.equally-likely"],
          },
          {
            criterion: "conclusion",
            guide: "Recognises Σ X(s)P(s) as E(X) and reaches aE(X) + b.",
          },
        ],
        solution: [
          "Adding over the outcomes $s$ of the experiment, $E(aX + b) = \\sum_s (aX(s) + b)\\,P(s)$.",
          "Splitting the sum and taking out the constants, this is $a \\sum_s X(s)\\,P(s) + b \\sum_s P(s)$.",
          "$\\sum_s X(s)\\,P(s) = E(X)$, and $\\sum_s P(s) = 1$, as the chances of all the outcomes add up to 1.",
          "So $E(aX + b) = aE(X) + b$.",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Adding over the outcomes, E(aX + b) = Σ (aX(s) + b) P(s).",
              "= a Σ X(s) P(s) + b Σ P(s), splitting the sum and taking out a and b.",
              "Σ X(s) P(s) is E(X), and Σ P(s) = 1 because the chances of all the outcomes add to 1.",
              "So E(aX + b) = aE(X) + b.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "over values, with the total chance not explained",
            answer: ["E(aX + b) = Σ (ax + b) P(X = x) = a Σ x P(X = x) + b Σ P(X = x).", "= aE(X) + b."].join("\n"),
            scores: { strategy: 2, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "assumes the rule for aX",
            answer: ["E(aX + b) = E(aX) + E(b) = aE(X) + b, since a and b are constants."].join("\n"),
            scores: { strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 1,
            failure: "circular-step",
          },
          {
            label: "checks with a die",
            answer: [
              "Let X be a die, so E(X) = 3.5, and take a = 2 and b = 1.",
              "2X + 1 takes the values 3, 5, 7, 9, 11, 13, each with chance 1/6, so E(2X + 1) = 48/6 = 8.",
              "2 × 3.5 + 1 = 8, so E(aX + b) = aE(X) + b.",
            ].join("\n"),
            scores: { strategy: 0, justified: 1, conclusion: 0 },
            failsAt: 3,
            failure: "quantifier-slip",
          },
        ],
        hints: [
          "Write E(aX + b) as a sum, each value or outcome weighted by its chance.",
          "What do all the chances add up to?",
        ],
      },
    ),
  }),
];
