import "server-only";
import { infopy, infopyq, infopyr } from "@/content/information";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Information and entropy. */
export const questions = [
  // Surprise.
  written({
    id: "sup-eighth",
    concept: "info.surprise",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "en-surprise",
    prompt: "An event has chance $\\frac18$. What is its surprise, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["8", "0.125", "4"],
    explanation: "The surprise is log₂ 8 = 3, since 2³ = 8.",
    hints: ["Turn the chance upside down first.", "Which power of 2 is that?"],
    check: infopy('bits("1/8")'),
  }),
  written({
    id: "sup-tosses",
    concept: "info.surprise",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "en-surprise",
    prompt: "A fair coin is tossed 10 times. How many bits is the surprise of the exact sequence that comes up?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["1", "1024", "5"],
    explanation: "Every sequence has chance 1/2¹⁰, so its surprise is 10 bits: one for each toss.",
    hints: ["What is one toss worth?", "The tosses are independent, so add."],
    check: infopy("bits(F(1, 2) ** 10)"),
  }),
  written({
    id: "sup-add",
    concept: "info.surprise",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "en-surprise",
    prompt:
      "Two independent events have surprises of 3 bits and 5 bits. What is the surprise of both happening, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["15", "4", "2"],
    explanation: "Their chances multiply, 1/8 × 1/32 = 1/256, and the surprises add: 3 + 5 = 8.",
    hints: ["What happens to the chances of independent events?", "The log of a product is a sum."],
    check: infopy("bits(F(1, 2 ** 3) * F(1, 2 ** 5))"),
  }),
  written({
    id: "sup-back",
    concept: "info.surprise",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "en-surprise",
    prompt: "A message has a surprise of 6 bits. How likely was it?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{64}" },
    wrong: ["\\frac{1}{6}", "\\frac{1}{36}", "\\frac{1}{12}"],
    explanation: "−log₂ p = 6 means p = 2⁻⁶ = 1/64.",
    hints: ["Undo the logarithm.", "Each bit halves the chance."],
    check: infopyq("next(F(1, n) for n in range(1, 999) if bits(F(1, n)) == 6)"),
  }),
  written({
    id: "sup-nats",
    concept: "info.surprise",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "en-surprise",
    prompt: "A model's loss is reported as 2 nats. One nat is about 1.443 bits. About how many bits is the loss?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.886 },
    wrong: ["1.386", "3.443", "0.722"],
    explanation: "2 × 1.443 = 2.886. A nat is the larger unit, so the number of bits is larger.",
    hints: ["Which unit is larger?", "Multiply by the bits in one nat."],
    check: infopyr("2 * round(1 / math.log(2), 3)"),
  }),
  written({
    id: "sup-most",
    concept: "info.surprise",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "en-surprise",
    prompt: "Which of these carries the most information, in bits?",
    question: {
      kind: "choice",
      options: [
        "A fair die shows a 6",
        "A card drawn from a full pack is a heart",
        "A fair coin lands heads three times in a row",
        "A letter picked from the word MISSISSIPPI is an S",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "The chances are 1/6, 1/4, 1/8 and 4/11. The least likely is worth the most: three heads in a row, at 3 bits.",
    hints: ["Work out each chance.", "The rarest event is the most surprising."],
  }),
  written({
    id: "sup-tests",
    concept: "info.surprise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "en-surprise",
    prompt:
      "One of 1000 machines is faulty, each as likely as the others. One test can tell you whether the fault is in any group of machines you choose. What is the smallest number of tests that is sure to be enough?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    explanation:
      "A test has two answers, so k tests can tell at most 2ᵏ machines apart. 2⁹ = 512 is too few and 2¹⁰ = 1024 is enough, by halving the group each time. log₂ 1000 ≈ 9.97, rounded up.",
    hints: ["Each test has two answers. How many cases can k tests tell apart?", "Halve the group each time."],
    check: infopy("next(k for k in range(99) if 2 ** k >= 1000)"),
  }),
  written({
    id: "sup-called-off",
    concept: "info.surprise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "en-surprise",
    prompt:
      "Rain has chance $\\frac14$. When it rains a match is called off with chance $\\frac12$, and it is never called off otherwise. What is the surprise, in bits, of hearing that the match is off?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation: "P(off) = 1/4 × 1/2 = 1/8, so the surprise is log₂ 8 = 3 bits.",
    hints: ["Find the chance that the match is called off.", "Rain and then the decision: multiply."],
    check: infopy('bits(num("1/4") * num("1/2") + num("3/4") * 0)'),
  }),
  written({
    id: "sup-tokens",
    concept: "info.surprise",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "en-surprise",
    prompt:
      "A model reads a sentence of five tokens and gives them, each one given those before it, the chances $\\frac12, \\frac14, \\frac12, \\frac1{16}$ and $\\frac12$. What is the surprise of the whole sentence, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 9 },
    explanation:
      "The chance of the sentence is the product of the five, so its surprise is the sum of theirs: 1 + 2 + 1 + 4 + 1 = 9.",
    hints: ["How do you get the chance of the whole sentence?", "Add up five surprises."],
    check: infopy('bits(math.prod(fr(["1/2", "1/4", "1/2", "1/16", "1/2"])))'),
  }),
  written({
    id: "sup-code",
    concept: "info.surprise",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "en-surprise",
    prompt:
      "Multiply a few thousand chances together and a float underflows to 0. Surprises add instead, and never do. Define `message_bits(chances)`, which takes a list with the chance of each token of a message, given those before it, and returns the surprise of the whole message in bits: `0.0` for an empty message, and `math.inf` if any chance is 0.",
    question: {
      kind: "code",
      fileName: "message_bits.py",
      starterCode: `import math


def message_bits(chances):
    product = 1.0
    for p in chances:
        product *= p
    return -math.log2(product)
`,
      tests: `import math


def test_powers_of_a_half():
    expect_close(message_bits([0.5, 0.25, 0.125]), 6.0, 1e-9)


def test_other_chances():
    expect_close(message_bits([0.9, 0.3]), 1.8889686876, 1e-9)


def test_a_certain_message_has_no_surprise():
    expect_close(message_bits([1.0, 1.0]), 0.0, 1e-12)


def test_an_empty_message():
    expect_close(message_bits([]), 0.0, 1e-12)


def test_a_long_message_does_not_underflow():
    expect_close(message_bits([0.1] * 5000), 16609.6404744, 1e-6)


def test_an_impossible_token():
    expect_equal(message_bits([0.5, 0.0, 0.5]), math.inf)
`,
    },
    solution: `import math


def message_bits(chances):
    if any(p == 0 for p in chances):
        return math.inf
    return sum((-math.log2(p) for p in chances), 0.0)
`,
    hints: [
      "Take the logarithm of each chance before you put them together.",
      "log2(0) is an error in Python, so deal with a chance of 0 first.",
    ],
  }),

  // Entropy.
  written({
    id: "ent-sixteen",
    concept: "info.entropy",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "en-entropy",
    prompt: "$X$ is equally likely to be any of 16 values. What is $H(X)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["16", "8", "2"],
    explanation: "Every value has a surprise of log₂ 16 = 4, so that is the average too.",
    hints: ["What is the surprise of each value?", "All the surprises are the same."],
    check: infopy("ent([F(1, 16)] * 16)"),
  }),
  written({
    id: "ent-halves",
    concept: "info.entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "en-entropy",
    prompt: "$X$ takes three values, with chances $\\frac12$, $\\frac14$ and $\\frac14$. What is $H(X)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    wrong: ["5", "1.585", "1.667"],
    explanation: "The surprises are 1, 2 and 2, and their average is ½ × 1 + ¼ × 2 + ¼ × 2 = 1.5.",
    hints: ["Write down the three surprises.", "Weight each by its chance and add."],
    check: infopy('ent(["1/2", "1/4", "1/4"])'),
  }),
  written({
    id: "ent-certain",
    concept: "info.entropy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "en-entropy",
    prompt: "$X$ is 7 with chance 1. What is $H(X)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["7", "1", "2.807"],
    explanation: "A certain value has surprise log₂ 1 = 0, so there is nothing to average but 0.",
    hints: ["How surprising is a certain event?", "The value 7 itself plays no part."],
    check: infopy("ent([1])"),
  }),
  written({
    id: "ent-relabel",
    concept: "info.entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "en-entropy",
    prompt: "$X$ is 0 or 1, each with chance $\\frac12$, and $Y = 1000X + 5$. What is $H(Y)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["10", "2", "6"],
    explanation: "Y is 5 or 1005, each with chance ½. Entropy looks only at the chances, so it is still 1 bit.",
    hints: ["Which values does Y take, and with what chances?", "Does entropy use the values?"],
    check: infopy("ent(list(law(lambda x: 1000 * x + 5, [0, 1]).values()))"),
  }),
  written({
    id: "ent-symmetric",
    concept: "info.entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "en-entropy",
    prompt:
      "A coin that lands heads with chance 0.2 has entropy $h(0.2) \\approx 0.722$ bits. What is $h(0.8)$, about?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.722 },
    wrong: ["0.278", "2.888", "0.8"],
    explanation: "h(p) swaps its two terms when p becomes 1 − p, so h(0.8) = h(0.2) ≈ 0.722.",
    hints: ["What are the two chances for each coin?", "Does it matter which side is called heads?"],
    check: infopyr('ent(["0.8", "0.2"])'),
  }),
  written({
    id: "ent-greatest",
    concept: "info.entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "en-entropy",
    prompt: "Which list of chances has the greatest entropy?",
    question: {
      kind: "choice",
      options: ["0.97, 0.01, 0.01, 0.01", "0.25, 0.25, 0.25, 0.25", "0.5, 0.5", "0.5, 0.25, 0.125, 0.125"],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "Four equal chances reach log₂ 4 = 2 bits, the most four outcomes can have. The others have about 0.24, 1 and 1.75.",
    hints: ["What is the most entropy that n outcomes can have?", "When is it reached?"],
  }),
  written({
    id: "ent-spinner",
    concept: "info.entropy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "en-entropy",
    prompt:
      "A spinner stops on red with chance $\\frac14$, and otherwise on one of 6 other colours, each as likely as the rest. What is the entropy of its colour, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.75 },
    explanation: "Each other colour has chance ¾ ÷ 6 = 1/8. So H = ¼ × 2 + 6 × ⅛ × 3 = 0.5 + 2.25 = 2.75.",
    hints: ["What is the chance of each of the other six colours?", "Add up chance times surprise for all seven."],
    check: infopy('ent(["1/4"] + [F(3, 4) / 6] * 6)'),
  }),
  written({
    id: "ent-loaded",
    concept: "info.entropy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 95,
    slot: "en-entropy",
    prompt:
      "A loaded die shows 6 with chance $\\frac12$ and each other face with chance $\\frac1{10}$. Take $\\log 10 \\approx 3.322$. What is its entropy in bits, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.16 },
    explanation: "½ × 1 + 5 × 0.1 × 3.322 = 0.5 + 1.661 = 2.161, which is 2.16. A fair die has 2.58.",
    hints: ["The five other faces together have chance ½.", "Their surprise is log₂ 10 each."],
    check: infopyr('ent(["1/2"] + ["1/10"] * 5)', 2),
  }),
  written({
    id: "ent-most-given-half",
    concept: "info.entropy",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "en-entropy",
    prompt:
      "$X$ takes one of 5 values, and one of them has chance $\\frac12$. The other four chances may be anything that fits. What is the largest $H(X)$ can be, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "The ½ gives ½ × 1. The rest is largest when the other four share the remaining ½ equally, at ⅛ each: 4 × ⅛ × 3 = 1.5. Together 2 bits.",
    hints: ["When is entropy greatest over four outcomes?", "Share the remaining half as evenly as you can."],
    check: infopy(
      "max(ent([F(1, 2), F(a, 32), F(b, 32), F(c, 32), F(16 - a - b - c, 32)]) for a in range(17) for b in range(17 - a) for c in range(17 - a - b))",
    ),
  }),
  written({
    id: "ent-code",
    concept: "info.entropy",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "en-entropy",
    prompt:
      "Define `text_entropy(text)`: the entropy, in bits, of a character picked at random from `text`, every position as likely as any other. An empty text has entropy `0.0`.",
    question: {
      kind: "code",
      fileName: "text_entropy.py",
      starterCode: `import math


def text_entropy(text):
    return 0.0
`,
      tests: `def test_four_different_letters():
    expect_close(text_entropy("abcd"), 2.0, 1e-9)


def test_a_favourite_letter():
    expect_close(text_entropy("aaaabbcd"), 1.75, 1e-9)


def test_the_order_does_not_matter():
    expect_close(text_entropy("dabacaba"), 1.75, 1e-9)


def test_one_letter_over_and_over():
    expect_close(text_entropy("zzzzzz"), 0.0, 1e-12)


def test_chances_that_are_not_powers_of_a_half():
    expect_close(text_entropy("mississippi"), 1.8230679823, 1e-9)


def test_spaces_and_case_count():
    expect_close(text_entropy("A a "), 1.5, 1e-9)


def test_an_empty_text():
    expect_close(text_entropy(""), 0.0, 1e-12)
`,
    },
    solution: `import math
from collections import Counter


def text_entropy(text):
    n = len(text)
    return sum((c / n * math.log2(n / c) for c in Counter(text).values()), 0.0)
`,
    hints: [
      "Count how often each character appears, and divide by the length.",
      "Add up chance times surprise, over the different characters only.",
    ],
  }),
  written({
    id: "ent-prove",
    concept: "info.entropy",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "en-prove",
    ...proof(
      "A random variable $X$ has an outcome of chance $p > 0$. Make a new variable $X'$ by splitting that outcome into two, with chances $q > 0$ and $r > 0$, where $q + r = p$, and leaving the others alone. Prove that $H(X') - H(X) = p\\,h\\!\\left(\\frac qp\\right)$, where $h$ is the binary entropy, and deduce that splitting an outcome always raises the entropy.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Sees that only the split outcome's terms differ, so the change is q log 1/q + r log 1/r − p log 1/p.",
            concepts: ["info.entropy"],
          },
          {
            criterion: "justified",
            guide:
              "Writes p log 1/p as (q + r) log 1/p and joins the logarithms: q log(p/q) + r log(p/r). Uses the laws of logarithms correctly.",
            concepts: ["info.entropy", "ex.log-laws"],
          },
          {
            criterion: "definitions",
            guide: "Takes p out and notes r/p = 1 − q/p, so that what is left is h(q/p) exactly as defined.",
            concepts: ["info.entropy"],
          },
          {
            criterion: "conclusion",
            guide: "Says why p h(q/p) > 0: q/p lies strictly between 0 and 1, where h is positive.",
            concepts: ["info.entropy"],
          },
        ],
        solution: [
          "All other outcomes add the same to $H(X)$ and $H(X')$, so $H(X') - H(X) = q\\log\\frac1q + r\\log\\frac1r - p\\log\\frac1p$.",
          "Since $p = q + r$, we have $p\\log\\frac1p = q\\log\\frac1p + r\\log\\frac1p$. So the difference is $q\\log\\frac pq + r\\log\\frac pr$.",
          "Take out $p$: it is $p\\left(\\frac qp\\log\\frac pq + \\frac rp\\log\\frac pr\\right)$. As $\\frac rp = 1 - \\frac qp$, the bracket is $h\\!\\left(\\frac qp\\right)$.",
          "Both $q$ and $r$ are above 0, so $0 < \\frac qp < 1$. Then both terms of $h\\!\\left(\\frac qp\\right)$ are positive, and $p > 0$, so $H(X') > H(X)$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Only the split outcome changes, so H(X') − H(X) = q log(1/q) + r log(1/r) − p log(1/p).",
              "p log(1/p) = (q + r) log(1/p), so this is q log(p/q) + r log(p/r).",
              "= p[(q/p) log(p/q) + (r/p) log(p/r)], and r/p = 1 − q/p, so it is p h(q/p).",
              "Because q, r > 0, q/p is strictly between 0 and 1, where h is positive. So H(X') > H(X).",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "why it is positive only stated",
            answer: [
              "The difference is q log(1/q) + r log(1/r) − p log(1/p), as nothing else changes.",
              "Put p = q + r in the last term: q log(p/q) + r log(p/r) = p h(q/p), because r/p = 1 − q/p.",
              "This is positive, so the entropy goes up.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, definitions: 2, conclusion: 1 },
            failsAt: null,
          },
          {
            label: "by the largest entropy",
            answer: [
              "X' has one more outcome than X.",
              "The largest entropy of n + 1 outcomes is log(n + 1), which is more than log n.",
              "So H(X') is larger than H(X).",
            ].join("\n"),
            scores: { strategy: 0, justified: 0, definitions: 0, conclusion: 0 },
            failsAt: 3,
            failure: "non-sequitur",
          },
        ],
        hints: [
          "Which terms of the two sums differ?",
          "Write p in front of the last logarithm as q + r, and join the logarithms.",
        ],
      },
    ),
  }),
];
