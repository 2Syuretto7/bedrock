import "server-only";
import { infopy, infopyr, jointTex } from "@/content/information";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Joint and conditional entropy. */
export const questions = [
  // Joint and conditional entropy.
  written({
    id: "jnt-table",
    concept: "info.joint-entropy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "jt-joint",
    prompt: `The joint chances of $X$ and $Y$ are ${jointTex([
      ["\\frac12", "\\frac18"],
      ["\\frac14", "\\frac18"],
    ])}. What is $H(X, Y)$, in bits?`,
    question: { kind: "number" },
    key: { kind: "number", value: 1.75 },
    wrong: ["2", "1.25", "9"],
    explanation: "Treat the four pairs as four outcomes: ½ × 1 + ¼ × 2 + ⅛ × 3 + ⅛ × 3 = 1.75.",
    hints: ["A pair is one outcome.", "Weight the surprise of each cell by its chance."],
    check: infopy("ent(flat(joint([[4, 1], [2, 1]])))"),
  }),
  written({
    id: "jnt-independent",
    concept: "info.joint-entropy",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "jt-joint",
    prompt:
      "$X$ is the toss of a fair coin and $Y$ an independent throw of a fair die with 8 sides. What is $H(X, Y)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["3", "16", "2"],
    explanation: "The 16 pairs are equally likely, so H = log₂ 16 = 4, which is 1 + 3.",
    hints: ["How many pairs are there?", "Are they equally likely?"],
    check: infopy("ent(flat(joint([[1] * 8] * 2)))"),
  }),
  written({
    id: "jnt-given",
    concept: "info.joint-entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "jt-joint",
    prompt:
      "$Y$ is 0 with chance $\\frac34$, and then $X$ is certain. It is 1 with chance $\\frac14$, and then $X$ is equally likely to be any of 4 values. What is $H(X \\mid Y)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["2", "1", "0.25"],
    explanation: "Given Y = 0 there are 0 bits left, and given Y = 1 there are 2. The average is ¾ × 0 + ¼ × 2 = 0.5.",
    hints: ["Find the entropy left by each value of Y.", "Then average, weighted by the chances of Y."],
    check: infopy("hxgy(joint([[12, 1], [0, 1], [0, 1], [0, 1]]))"),
  }),
  written({
    id: "jnt-square",
    concept: "info.joint-entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "jt-joint",
    prompt: "$X$ is $-2$, $-1$, 1 or 2, each equally likely, and $Y = X^2$. What is $H(X \\mid Y)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["2", "0", "0.5"],
    explanation: "Y gives the size of X but not its sign, and both signs are equally likely: 1 bit is left.",
    hints: ["Suppose Y is 4. What can X be?", "The same holds for each value of Y."],
    check: infopy("hxgy(joint([[1 if x * x == y else 0 for y in (1, 4)] for x in (-2, -1, 1, 2)]))"),
  }),
  written({
    id: "jnt-zero",
    concept: "info.joint-entropy",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "jt-joint",
    prompt: "What does $H(X \\mid Y) = 0$ say?",
    question: {
      kind: "choice",
      options: [
        "$X$ and $Y$ are independent",
        "$X$ is certain even before $Y$ is seen",
        "$Y$ is decided by $X$",
        "$X$ is decided by $Y$",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "For every y with a chance above 0, no surprise is left in X, so X has only one possible value there. That makes X a function of Y. The other way round need not hold.",
    hints: [
      "What does an entropy of 0 mean for each value of Y?",
      "Which variable is known, and which is then certain?",
    ],
  }),
  written({
    id: "jnt-other-way",
    concept: "info.joint-entropy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 85,
    slot: "jt-joint",
    prompt: `The joint chances are ${jointTex([
      ["\\frac14", "\\frac14"],
      ["\\frac14", "0"],
      ["\\frac18", "\\frac18"],
    ])}. What is $H(Y \\mid X)$, in bits?`,
    question: { kind: "number" },
    key: { kind: "number", value: 0.75 },
    explanation:
      "Given X = 0 (chance ½) or X = 2 (chance ¼), Y is a fair coin. Given X = 1 it is certain. So H(Y | X) = ½ × 1 + ¼ × 0 + ¼ × 1 = 0.75.",
    hints: ["Take one row at a time, and divide it by its total.", "Weight each row's entropy by the row's chance."],
    check: infopy("hygx(joint([[2, 2], [2, 0], [1, 1]]))"),
  }),
  written({
    id: "jnt-total",
    concept: "info.joint-entropy",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "jt-joint",
    prompt:
      "Two fair dice have 4 sides each, numbered 1 to 4. $X$ is the first die and $S$ the total of both. What is $H(S \\mid X)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Once X is known, S is X plus the second die, which takes 4 equally likely values. So 2 bits are left, whatever X is.",
    hints: ["Suppose the first die shows 3. What can the total be?", "How likely is each of those?"],
    check: infopy("hygx(joint([[1 if 1 <= s - x <= 4 else 0 for s in range(2, 9)] for x in range(1, 5)]))"),
  }),
  written({
    id: "jnt-balls",
    concept: "info.joint-entropy",
    mode: "reasoning",
    difficulty: 1,
    seconds: 100,
    slot: "jt-joint",
    prompt:
      "A box holds 3 red balls and 1 blue. Two are drawn without putting the first back. Take $h(\\frac13) \\approx 0.918$. What is the entropy of the second colour given the first, in bits, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.69 },
    explanation:
      "If the first is red (chance ¾), two red and one blue are left: h(⅓) ≈ 0.918. If it is blue, only red is left: 0. So ¾ × 0.918 ≈ 0.69.",
    hints: ["What is left in the box after a red ball? After the blue one?", "Average the two entropies."],
    check: infopyr("hygx(joint([[6, 3], [3, 0]]))", 2),
  }),
  written({
    id: "jnt-code",
    concept: "info.joint-entropy",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "jt-joint",
    prompt:
      "Define `conditional_entropy(table)`, where `table[i][j]` is the chance that $X$ takes its value `i` and $Y$ its value `j`. Return $H(Y \\mid X)$ in bits. Some cells, and whole rows, may be 0.",
    question: {
      kind: "code",
      fileName: "conditional_entropy.py",
      starterCode: `import math


def conditional_entropy(table):
    return 0.0
`,
      tests: `def test_rain_and_an_umbrella():
    expect_close(conditional_entropy([[0.25, 0.25], [0.0, 0.5]]), 0.5, 1e-9)


def test_the_other_way_round():
    expect_close(conditional_entropy([[0.25, 0.0], [0.25, 0.5]]), 0.6887218755, 1e-9)


def test_independent():
    expect_close(conditional_entropy([[0.15, 0.35], [0.15, 0.35]]), 0.8812908992, 1e-9)


def test_one_decides_the_other():
    expect_close(conditional_entropy([[0.0, 0.3], [0.7, 0.0]]), 0.0, 1e-9)


def test_an_impossible_row():
    expect_close(conditional_entropy([[0.0, 0.0, 0.0], [0.5, 0.25, 0.25]]), 1.5, 1e-9)


def test_more_columns_than_rows():
    expect_close(conditional_entropy([[0.125, 0.125, 0.125, 0.125], [0.5, 0.0, 0.0, 0.0]]), 1.0, 1e-9)
`,
    },
    solution: `import math


def conditional_entropy(table):
    total = 0.0
    for row in table:
        px = sum(row)
        for p in row:
            if p > 0:
                total += p * math.log2(px / p)
    return total
`,
    hints: [
      "A row adds up to P(X = i). What is P(Y = j given X = i) in terms of it?",
      "Each cell adds its joint chance times the surprise of the conditional chance.",
    ],
  }),

  // The chain rule.
  written({
    id: "chn-sum",
    concept: "info.chain-rule",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "jt-chain",
    prompt: "$H(X) = 2$ bits and $H(Y \\mid X) = 0.5$ bits. What is $H(X, Y)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5 },
    wrong: ["1.5", "1", "4"],
    explanation: "The chain rule: H(X, Y) = H(X) + H(Y | X) = 2.5.",
    hints: ["Learn X first. What is then left to learn?", "The two parts add."],
    check: infopy("ent(flat(joint([[1, 1], [1, 1], [2, 0], [2, 0]])))"),
  }),
  written({
    id: "chn-left",
    concept: "info.chain-rule",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "jt-chain",
    prompt: "$H(X, Y) = 3.5$ bits and $H(Y) = 1.5$ bits. What is $H(X \\mid Y)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["5", "3.5", "1.5"],
    explanation: "H(X, Y) = H(Y) + H(X | Y), so H(X | Y) = 3.5 − 1.5 = 2.",
    hints: ["Write the chain rule with Y first.", "Subtract."],
    check: infopy("F(7, 2) - F(3, 2)"),
  }),
  written({
    id: "chn-most",
    concept: "info.chain-rule",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "jt-chain",
    prompt: "$H(X) = 3$ bits and $H(Y) = 2$ bits. What is the largest $H(X, Y)$ can be?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["3", "6", "2.5"],
    explanation: "H(X, Y) = H(X) + H(Y | X) ≤ H(X) + H(Y) = 5, reached when X and Y are independent.",
    hints: ["How large can H(Y | X) be?", "When is it that large?"],
    check: infopy("ent(flat(joint([[1] * 4] * 8)))"),
  }),
  written({
    id: "chn-least",
    concept: "info.chain-rule",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 45,
    slot: "jt-chain",
    prompt: "$H(X) = 3$ bits and $H(Y) = 2$ bits. What is the smallest $H(X, Y)$ can be?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["2", "1", "5"],
    explanation:
      "H(X, Y) = H(X) + H(Y | X) ≥ H(X) = 3, reached when X decides Y. It is at least H(Y) as well, but 3 is the larger.",
    hints: ["How small can H(Y | X) be?", "A pair holds at least as much as either part."],
    check: infopy("ent(flat(joint([[1 if y == x // 2 else 0 for y in range(4)] for x in range(8)])))"),
  }),
  written({
    id: "chn-seed",
    concept: "info.chain-rule",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "jt-chain",
    prompt:
      "A program turns a random seed of 64 bits into a list of 1,000,000 bits, with no other source of chance. At most how many bits of entropy does the list have?",
    question: { kind: "number" },
    key: { kind: "number", value: 64 },
    wrong: ["1000000", "1000064", "15625"],
    explanation: "The list is a function of the seed, so its entropy is at most the seed's, 64 bits.",
    hints: ["What decides the list?", "Can a function add entropy?"],
    check: infopy("ent([F(1, 2 ** 8)] * 2 ** 8) * 8"),
  }),
  written({
    id: "chn-one-value",
    concept: "info.chain-rule",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "jt-chain",
    prompt: "You learn that $Y = y$. What can be said for sure about $H(X \\mid Y = y)$?",
    question: {
      kind: "choice",
      options: [
        "It may be more than $H(X)$, though its average over $Y$ is not",
        "It is at most $H(X)$, whatever $y$ is",
        "It equals $H(X, Y) - H(Y)$",
        "It is 0, since $Y$ is known",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Conditioning lowers entropy on average. A single surprising value can leave X more open than before, and H(X, Y) − H(Y) is the average, H(X | Y).",
    hints: ["The theorem is about an average.", "Think of an alarm that is often false."],
  }),
  written({
    id: "chn-letters",
    concept: "info.chain-rule",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "jt-chain",
    prompt:
      "The first letter of a code word has 4 bits of entropy, and each later letter has 2.5 bits given all those before it. What is the entropy of a word of 9 letters, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 24 },
    explanation: "By the chain rule the parts add: 4 + 8 × 2.5 = 24.",
    hints: ["Pay for one letter at a time, each given those before.", "How many letters come after the first?"],
    check: infopy("4 + sum(F(5, 2) for _ in range(9 - 1))"),
  }),
  written({
    id: "chn-turn-round",
    concept: "info.chain-rule",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "jt-chain",
    prompt: "$H(X) = 2$, $H(Y) = 1.5$ and $H(X \\mid Y) = 1.2$ bits. What is $H(Y \\mid X)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.7 },
    explanation: "H(X, Y) = H(Y) + H(X | Y) = 2.7. Then H(Y | X) = 2.7 − H(X) = 0.7.",
    hints: ["Find the entropy of the pair first.", "Then use the chain rule the other way round."],
    check: infopy("F(3, 2) + F(6, 5) - 2"),
  }),
  written({
    id: "chn-low",
    concept: "info.chain-rule",
    mode: "reasoning",
    difficulty: 1,
    seconds: 110,
    slot: "jt-chain",
    prompt:
      "$X$ is a throw of a fair die with 8 sides, and $Y$ says whether it shows 1 or 2. Take $h(\\frac14) \\approx 0.811$. What is $H(X \\mid Y)$ in bits, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.19 },
    explanation: "Y is a function of X, so H(X, Y) = H(X) = 3, and H(X | Y) = 3 − H(Y) = 3 − h(¼) ≈ 3 − 0.811 = 2.189.",
    hints: ["What does Y add once X is known?", "So the pair's entropy is that of X alone."],
    check: infopyr("hxgy(joint([[1, 0]] * 2 + [[0, 1]] * 6))", 2),
  }),
  written({
    id: "chn-prove",
    concept: "info.chain-rule",
    mode: "reasoning",
    difficulty: 1,
    slot: "jt-prove",
    ...proof(
      "The entropy of $X$ given two variables is $H(X \\mid Y, Z) = \\sum_{y, z} p(y, z)\\,H(X \\mid Y = y, Z = z)$. Prove that learning $Y$ as well as $Z$ never raises it: $H(X \\mid Y, Z) \\le H(X \\mid Z)$. You may use that conditioning never raises entropy, $H(X \\mid Y) \\le H(X)$, for any joint distribution of $X$ and $Y$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide:
              "Fixes a value z and applies the given theorem to the joint distribution of X and Y given Z = z, then averages over z.",
            concepts: ["info.chain-rule"],
          },
          {
            criterion: "definitions",
            guide:
              "Writes p(y, z) = p(z) p(y | z) and groups the sum by z, so that the inner sum is the conditional entropy of X given Y in the world where Z = z.",
            concepts: ["info.joint-entropy", "prob.conditional-distributions"],
          },
          {
            criterion: "justified",
            guide:
              "Says why the theorem may be used for each z: given Z = z, X and Y have a joint distribution of their own, p(x, y | z).",
            concepts: ["info.chain-rule"],
          },
          {
            criterion: "conclusion",
            guide: "Multiplies by p(z) ≥ 0, which keeps the inequality, and sums to H(X | Z).",
            concepts: ["info.joint-entropy"],
          },
        ],
        solution: [
          "Since $p(y, z) = p(z)\\,p(y \\mid z)$, group the sum by $z$: $H(X \\mid Y, Z) = \\sum_z p(z)\\sum_y p(y \\mid z)\\,H(X \\mid Y = y, Z = z)$.",
          "Fix $z$ with $p(z) > 0$. Given $Z = z$, the variables $X$ and $Y$ have the joint distribution $p(x, y \\mid z)$. The inner sum is the conditional entropy of $X$ given $Y$ for that distribution.",
          "Conditioning never raises entropy, for any joint distribution, so the inner sum is at most the entropy of $X$ in that distribution, which is $H(X \\mid Z = z)$.",
          "Multiply by $p(z) \\ge 0$ and add over $z$: $H(X \\mid Y, Z) \\le \\sum_z p(z)\\,H(X \\mid Z = z) = H(X \\mid Z)$. $\\blacksquare$",
        ].join("\n"),
        alternatives: [
          "Write H(X | Y, Z) − H(X | Z) as Σ p(x, y, z) log [p(x | z) / p(x | y, z)] and use ln t ≤ t − 1, as in the proof of the theorem.",
        ],
        anchors: [
          {
            label: "complete",
            answer: [
              "H(X | Y, Z) = Σ_z p(z) Σ_y p(y | z) H(X | Y = y, Z = z), because p(y, z) = p(z) p(y | z).",
              "For a fixed z, p(x, y | z) is a joint distribution of X and Y, and the inner sum is H(X | Y) for it.",
              "By the theorem it is at most H(X) for that distribution, which is H(X | Z = z).",
              "Weighting by p(z) ≥ 0 and summing over z gives H(X | Y, Z) ≤ H(X | Z).",
            ].join("\n"),
            scores: { strategy: 2, definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "right idea, briefly put",
            answer: [
              "Condition everything on Z = z. The theorem then says that Y does not raise the entropy of X.",
              "This is true for each z, so it is true for the average over z with weights p(z).",
              "The averages are H(X | Y, Z) and H(X | Z).",
            ].join("\n"),
            scores: { strategy: 2, definitions: 1, justified: 1, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "assumes what is to be shown",
            answer: [
              "Knowing Y and Z is knowing more than knowing Z.",
              "More knowledge means less uncertainty, so H(X | Y, Z) ≤ H(X | Z).",
            ].join("\n"),
            scores: { strategy: 0, definitions: 0, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "circular-step",
          },
        ],
        hints: [
          "Hold Z at one value z. What kind of thing is p(x, y | z)?",
          "Group the double sum by z before you use the theorem.",
        ],
      },
    ),
  }),
];
