import "server-only";
import { infopy, infopyq, infopyr, jointTex } from "@/content/information";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Mutual information and channels. */
export const questions = [
  // Mutual information.
  written({
    id: "mut-drop",
    concept: "info.mutual-information",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "mu-mutual",
    prompt: "$H(X) = 2$ and $H(X \\mid Y) = 1.25$ bits. What is $I(X; Y)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.75 },
    wrong: ["3.25", "1.25", "1.6"],
    explanation: "It is the entropy that learning Y removes from X: 2 − 1.25 = 0.75.",
    hints: ["How much entropy did X have before, and how much after?", "Subtract."],
    check: infopy("F(2) - F(5, 4)"),
  }),
  written({
    id: "mut-three",
    concept: "info.mutual-information",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "mu-mutual",
    prompt: "$H(X) = 1$, $H(Y) = 1.5$ and $H(X, Y) = 2$ bits. What is $I(X; Y)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["4.5", "2.5", "1"],
    explanation: "I = H(X) + H(Y) − H(X, Y) = 0.5: what the pair saves on its two parts.",
    hints: ["If they were independent, what would the pair have?", "What is missing is shared."],
    check: infopy("mi(joint([[1, 1, 0], [0, 1, 1]]))"),
  }),
  written({
    id: "mut-self",
    concept: "info.mutual-information",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "mu-mutual",
    prompt: "$X$ is a throw of a fair die with 8 sides. What is $I(X; X)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["0", "6", "1"],
    explanation: "X says everything about itself: I(X; X) = H(X) − H(X | X) = 3 − 0.",
    hints: ["What entropy is left in X once X is known?", "So all of H(X) is removed."],
    check: infopy("mi(joint([[1 if i == j else 0 for j in range(8)] for i in range(8)]))"),
  }),
  written({
    id: "mut-parabola",
    concept: "info.mutual-information",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mu-mutual",
    prompt: "$X$ is $-2$, $-1$, 1 or 2, each equally likely, and $Y = X^2$. Which is true?",
    question: {
      kind: "choice",
      options: [
        "Covariance and mutual information are both 0",
        "Covariance is 0, but mutual information is not",
        "Mutual information is 0, but covariance is not",
        "Neither is 0",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "The covariance is E[X³] − E[X]E[X²] = 0, as the positive and negative values cancel. But X decides Y, so I(X; Y) = H(Y) = 1 bit.",
    hints: ["Which of the two sees only straight lines?", "Are X and Y independent?"],
  }),
  written({
    id: "mut-first",
    concept: "info.mutual-information",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mu-mutual",
    prompt: "$X$ is a string of 6 independent fair bits, and $Y$ is the first two of them. What is $I(X; Y)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    wrong: ["6", "4", "0.333"],
    explanation: "X decides Y, so I(X; Y) = H(Y) = 2. After Y, X has 4 of its 6 bits left.",
    hints: ["How much of X is still open once Y is known?", "Or: Y is a function of X."],
    check: infopy("mi(joint([[1 if x // 16 == y else 0 for y in range(4)] for x in range(64)]))"),
  }),
  written({
    id: "mut-overlap",
    concept: "info.mutual-information",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "mu-mutual",
    prompt: `The joint chances are ${jointTex([
      ["\\frac14", "\\frac18", "\\frac18"],
      ["0", "\\frac14", "\\frac14"],
    ])}. $Y$ has entropy 1.561 bits. What is $I(X; Y)$ in bits, to 2 decimal places?`,
    question: { kind: "number" },
    key: { kind: "number", value: 0.31 },
    explanation:
      "Given X = 0, Y has chances ½, ¼, ¼ and 1.5 bits. Given X = 1 it is a fair coin, 1 bit. So H(Y | X) = 1.25, and I = 1.561 − 1.25 = 0.311.",
    hints: ["Find the entropy left in Y by each value of X.", "I(X; Y) = H(Y) − H(Y | X)."],
    check: infopyr("mi(joint([[2, 1, 1], [0, 2, 2]]))", 2),
  }),
  written({
    id: "mut-normal",
    concept: "info.mutual-information",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 85,
    slot: "mu-mutual",
    prompt:
      "Two jointly normal variables have correlation 0.8. Take $\\ln 0.36 \\approx -1.022$. What is their mutual information in nats, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.511 },
    explanation: "I = −½ ln (1 − 0.64) = −½ ln 0.36 = 0.511. The sign of the correlation would not matter.",
    hints: ["Knowing one multiplies the variance of the other by 1 − ρ².", "Half the drop in ln of the variance."],
    check: infopyr("dent(npdf(0, 1), -12, 12) - dent(npdf(0, 0.6), -8, 8)"),
  }),
  written({
    id: "mut-xor",
    concept: "info.mutual-information",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "mu-mutual",
    prompt:
      "$A$, $B$ and $C$ are independent fair bits. $X$ is the pair $(A, B)$, and $Y$ is the pair $(B, C)$. What is $I(X; Y)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    explanation:
      "H(X) = H(Y) = 2, and together they hold just A, B and C: 3 bits. So I = 2 + 2 − 3 = 1, the bit they share.",
    hints: ["How many bits do X and Y hold together?", "Add the parts and take away the whole."],
    check: infopy("mi(joint([[1 if x % 2 == y // 2 else 0 for y in range(4)] for x in range(4)]))"),
  }),
  written({
    id: "mut-code",
    concept: "info.mutual-information",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mu-mutual",
    prompt:
      "Define `mutual_information(counts)`, where `counts[i][j]` is how many times $X$ took its value `i` and $Y$ its value `j`. Take the shares of the total as chances, and return $I(X; Y)$ in bits.",
    question: {
      kind: "code",
      fileName: "mutual_information.py",
      starterCode: `import math


def mutual_information(counts):
    return 0.0
`,
      tests: `def test_a_perfect_copy():
    expect_close(mutual_information([[5, 0], [0, 5]]), 1.0, 1e-9)


def test_independent():
    expect_close(mutual_information([[2, 6], [3, 9]]), 0.0, 1e-9)


def test_rain_and_an_umbrella():
    expect_close(mutual_information([[1, 1], [0, 2]]), 0.3112781245, 1e-9)


def test_swapping_the_two_changes_nothing():
    expect_close(mutual_information([[1, 0], [1, 2]]), 0.3112781245, 1e-9)


def test_a_square_has_no_line_but_plenty_of_information():
    expect_close(mutual_information([[0, 1], [1, 0], [0, 1]]), 0.9182958341, 1e-9)


def test_a_value_that_never_happened():
    expect_close(mutual_information([[4, 0, 0], [0, 4, 0]]), 1.0, 1e-9)
`,
    },
    solution: `import math


def mutual_information(counts):
    n = sum(map(sum, counts))
    px = [sum(row) / n for row in counts]
    py = [sum(column) / n for column in zip(*counts)]
    total = 0.0
    for i, row in enumerate(counts):
        for j, c in enumerate(row):
            if c > 0:
                p = c / n
                total += p * math.log2(p / (px[i] * py[j]))
    return total
`,
    hints: ["You need the chance of each row and of each column.", "Skip the cells with a count of 0."],
  }),

  // Data processing.
  written({
    id: "dpi-most",
    concept: "info.data-processing",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mu-processing",
    prompt:
      "$X \\to Y \\to Z$ is a Markov chain with $I(X; Y) = 0.6$ bits and $H(Z) = 2$. What is the largest $I(X; Z)$ can be?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    wrong: ["1.2", "2", "2.6"],
    explanation: "Z sees X only through Y, so I(X; Z) ≤ I(X; Y) = 0.6, however much entropy Z has.",
    hints: ["Where does Z get what it knows about X?", "Processing cannot add."],
    check: infopy('min(num("0.6"), 2)'),
  }),
  written({
    id: "dpi-layer",
    concept: "info.data-processing",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mu-processing",
    prompt: "In a plain chain of layers, what can a later layer do with the information about the input?",
    question: {
      kind: "choice",
      options: [
        "Add to it, if the layer is wide enough",
        "Add to it, if the layer is trained for long enough",
        "Keep it or lose some of it, and never add to it",
        "Nothing: every layer holds exactly the same amount",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "Each layer is computed from the one before, so the layers form a Markov chain. Training changes what is kept and how it is laid out, not the bound.",
    hints: ["What does a layer get to see?", "Which theorem speaks of a chain?"],
  }),
  written({
    id: "dpi-restore",
    concept: "info.data-processing",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "mu-processing",
    prompt:
      "A recording is squeezed into a small file that loses some of the sound. A program then rebuilds a clean recording from the file. What is true of the rebuilt recording?",
    question: {
      kind: "choice",
      options: [
        "It says no more about the original than the small file does",
        "It says more about the original, since it sounds better",
        "It says exactly as much as the original recording",
        "It says nothing about the original",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "Original, file and rebuilt recording form a chain. Whatever detail the program puts back comes from what it learnt elsewhere, not from this recording.",
    hints: ["What did the program have to work from?", "Sounding right and being informative are different things."],
  }),
  written({
    id: "dpi-broken",
    concept: "info.data-processing",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "mu-processing",
    prompt: "In which case can $I(X; Z)$ be larger than $I(X; Y)$?",
    question: {
      kind: "choice",
      options: [
        "$Z$ is made from $Y$ with some extra random noise",
        "$Z$ is a very large network applied to $Y$",
        "$Z$ is $Y$ written in another code",
        "$Z$ is made from $Y$ and a second reading of $X$",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "The inequality holds when Z sees X through Y alone. A second reading of X is another road to it, so the chain is broken.",
    hints: ["What does the theorem assume about Z?", "In which case does Z learn of X in another way?"],
  }),
  written({
    id: "dpi-invert",
    concept: "info.data-processing",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "mu-processing",
    prompt: "$I(X; Y) = 1.3$ bits, and $Z = 10Y + 2$. What is $I(X; Z)$, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.3 },
    wrong: ["13", "15", "0"],
    explanation: "Y can be worked out again from Z, so nothing is lost: I(X; Z) = I(X; Y) = 1.3.",
    hints: ["Can you get Y back from Z?", "Then each is a function of the other."],
    check: infopy('num("1.3") * 1'),
  }),
  written({
    id: "dpi-two-lines",
    concept: "info.data-processing",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "mu-processing",
    prompt:
      "A fair bit is sent down a line that flips it with chance 0.1, and what arrives is sent down a second line just like it. Take $h(0.1) \\approx 0.469$, $h(0.18) \\approx 0.680$ and $h(0.2) \\approx 0.722$. What is the mutual information between the first input and the last output in bits, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.32 },
    explanation:
      "The bit ends up wrong when exactly one line flips it: 2 × 0.1 × 0.9 = 0.18. So the two lines act as one with f = 0.18, and I = 1 − 0.680 = 0.32. One line alone gives 0.53.",
    hints: ["With what chance is the last output different from the first input?", "Two flips cancel."],
    check: infopyr('mi(through(["1/2", "1/2"], after(bsc("0.1"), bsc("0.1"))))', 2),
  }),
  written({
    id: "dpi-two-losses",
    concept: "info.data-processing",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mu-processing",
    prompt:
      "A fair bit crosses two links in a row. The first loses it with chance $\\frac12$, and the second loses it with chance $\\frac14$ if it is still there. A lost bit is seen to be lost. What is the mutual information between what is sent and what is finally seen, in bits?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.375 },
    explanation:
      "The bit gets through both with chance ½ × ¾ = 3/8. Then it is known exactly, and otherwise nothing is: I = 3/8 of a bit.",
    hints: [
      "With what chance does it survive both links?",
      "An erased bit says nothing, and an unerased one everything.",
    ],
    check: infopy('mi(through(["1/2", "1/2"], after(bec("1/2"), [["3/4", "1/4", 0], [0, 1, 0], [0, "1/4", "3/4"]])))'),
  }),
  written({
    id: "dpi-bottleneck",
    concept: "info.data-processing",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "mu-processing",
    prompt:
      "A picture with 5000 bits of entropy goes through a layer whose output is 4 symbols, each one of 256. A large network turns those into a new picture. At most how many bits about the first picture can the new one hold?",
    question: { kind: "number" },
    key: { kind: "number", value: 32 },
    explanation:
      "The layer's output has at most 256⁴ = 2³² values, so at most 32 bits of entropy. What it says about the picture is at most that, and the new picture says no more.",
    hints: [
      "How much entropy can the layer's output have?",
      "The new picture knows only what passed through the layer.",
    ],
    check: infopy("4 * ent([F(1, 256)] * 256)"),
  }),
  written({
    id: "dpi-prove",
    concept: "info.data-processing",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mu-prove",
    ...proof(
      "Let $Z = g(Y)$, where $g$ is one-to-one on the values that $Y$ takes. Use the data processing inequality to prove that $I(X; Z) = I(X; Y)$. Then give an example of variables $X$ and $Y$ and a function $g$ that is not one-to-one for which $I(X; g(Y)) < I(X; Y)$.",
      {
        rubric: [
          {
            criterion: "strategy",
            guide: "Uses the inequality twice, once along X → Y → Z and once along X → Z → Y.",
            concepts: ["info.data-processing"],
          },
          {
            criterion: "justified",
            guide:
              "Says why each is a Markov chain: Z is computed from Y alone, and Y = g⁻¹(Z) is computed from Z alone because g is one-to-one.",
            concepts: ["info.data-processing", "dm.injective-surjective"],
          },
          {
            criterion: "conclusion",
            guide: "Joins I(X; Z) ≤ I(X; Y) and I(X; Y) ≤ I(X; Z) into equality.",
            concepts: ["info.data-processing"],
          },
          {
            criterion: "cases",
            guide:
              "Gives a valid example with both mutual informations worked out, such as Y = X a fair bit and g constant: 1 bit against 0.",
            concepts: ["info.mutual-information"],
          },
        ],
        solution: [
          "$Z$ is computed from $Y$ alone, so $X \\to Y \\to Z$ is a Markov chain. By the data processing inequality $I(X; Z) \\le I(X; Y)$.",
          "Since $g$ is one-to-one on the values of $Y$, it has an inverse there, and $Y = g^{-1}(Z)$. So $Y$ is computed from $Z$ alone, $X \\to Z \\to Y$ is a Markov chain too, and $I(X; Y) \\le I(X; Z)$.",
          "The two inequalities give $I(X; Z) = I(X; Y)$.",
          "For the example, let $X$ be a fair bit, $Y = X$ and $g(y) = 0$ for both values. Then $I(X; Y) = H(X) = 1$, while $g(Y)$ is constant, so $I(X; g(Y)) = 0 < 1$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "Z = g(Y) depends on X only through Y, so X → Y → Z and I(X; Z) ≤ I(X; Y).",
              "g is one-to-one, so Y = g⁻¹(Z) depends on X only through Z, which gives X → Z → Y and I(X; Y) ≤ I(X; Z).",
              "So they are equal.",
              "Example: X uniform on {0, 1, 2, 3}, Y = X, g(y) = y mod 2. I(X; Y) = 2 bits and I(X; g(Y)) = H(g(Y)) = 1 bit.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2, cases: 2 },
            failsAt: null,
          },
          {
            label: "example not worked out",
            answer: [
              "By data processing I(X; Z) ≤ I(X; Y), as Z is a function of Y.",
              "Y is also a function of Z, because g can be undone, so I(X; Y) ≤ I(X; Z) as well.",
              "Hence they are equal.",
              "If g sends everything to 0 the information is lost, so then it is smaller.",
            ].join("\n"),
            scores: { strategy: 2, justified: 2, conclusion: 2, cases: 1 },
            failsAt: null,
          },
          {
            label: "one direction only",
            answer: [
              "Z is a function of Y, so by the data processing inequality I(X; Z) ≤ I(X; Y).",
              "Since g is one-to-one nothing is lost, so I(X; Z) = I(X; Y).",
            ].join("\n"),
            scores: { strategy: 0, justified: 1, conclusion: 0, cases: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "One chain gives one inequality. Which chain would give the other?",
          "For the example, let g throw something away.",
        ],
      },
    ),
  }),

  // Channels and capacity.
  written({
    id: "cha-erasure",
    concept: "info.channels",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mu-channels",
    prompt:
      "A channel erases each bit with chance 0.25, and otherwise delivers it. What is its capacity, in bits a use?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.75 },
    wrong: ["0.25", "1", "0.189"],
    explanation: "The capacity of an erasure channel is 1 − ε = 0.75. The 0.189 would be for flips, 1 − h(0.25).",
    hints: ["What share of the bits arrive?", "Is it known which ones are lost?"],
    check: infopy('round(cap(bec("0.25")), 7)'),
  }),
  written({
    id: "cha-half",
    concept: "info.channels",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "mu-channels",
    prompt: "A channel flips each bit with chance 0.5. What is its capacity, in bits a use?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["0.5", "1", "0.25"],
    explanation: "Whatever is sent, a fair coin arrives. The output is independent of the input: 1 − h(½) = 0.",
    hints: ["What does the output look like when a 0 is sent? And a 1?", "h(½) = 1."],
    check: infopy('round(cap(bsc("0.5")), 7) + 0.0'),
  }),
  written({
    id: "cha-liar",
    concept: "info.channels",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "mu-channels",
    prompt: "A faulty wire flips every bit without fail. What is its capacity, in bits a use?",
    question: { kind: "number" },
    key: { kind: "number", value: 1 },
    wrong: ["0", "0.5", "2"],
    explanation: "The receiver flips each bit back and loses nothing: 1 − h(1) = 1.",
    hints: ["Can the receiver work out what was sent?", "What is h(1)?"],
    check: infopy("round(cap(bsc(1)), 7)"),
  }),
  written({
    id: "cha-flip",
    concept: "info.channels",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mu-channels",
    prompt:
      "A channel flips each bit with chance 0.2, and $h(0.2) \\approx 0.722$. What is its capacity in bits a use, about?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.278 },
    wrong: ["0.8", "0.722", "0.6"],
    explanation: "1 − h(0.2) = 0.278. A flip costs far more than an erasure, as nobody knows where it is.",
    hints: ["The output has at most 1 bit of entropy.", "Take away the entropy of the noise."],
    check: infopyr('cap(bsc("0.2"))'),
  }),
  written({
    id: "cha-max",
    concept: "info.channels",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mu-channels",
    prompt: "Capacity is the largest value of $I(X; Y)$. The largest over what?",
    question: {
      kind: "choice",
      options: [
        "The chances of the noise, $p(y \\mid x)$",
        "The outputs $y$",
        "The length of the message",
        "The chances of the inputs, $p(x)$",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation: "The channel fixes p(y | x). The sender is free to choose how often each input is used.",
    hints: ["What is the sender free to choose?", "What belongs to the channel?"],
  }),
  written({
    id: "cha-uneven",
    concept: "info.channels",
    mode: "reasoning",
    difficulty: 1,
    seconds: 115,
    slot: "mu-channels",
    prompt:
      "A channel flips each bit with chance 0.1, and a 1 is sent only a quarter of the time. Take $h(0.1) \\approx 0.469$, $h(0.25) \\approx 0.811$ and $h(0.3) \\approx 0.881$. What is $I(X; Y)$ in bits, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.41 },
    explanation:
      "P(Y = 1) = ¼ × 0.9 + ¾ × 0.1 = 0.3, so H(Y) = 0.881. The noise accounts for h(0.1) = 0.469. I = 0.412, against a capacity of 0.531.",
    hints: ["With what chance does a 1 arrive?", "I(X; Y) = H(Y) − H(Y | X)."],
    check: infopyr('mi(through(["3/4", "1/4"], bsc("0.1")))', 2),
  }),
  written({
    id: "cha-dial",
    concept: "info.channels",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "mu-channels",
    prompt:
      "A dial has 16 positions. The one that is set arrives as itself, or as one of the next three round the dial, all four equally likely. What is the capacity, in bits a use?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "H(Y | X) = log₂ 4 = 2 whatever is set, and H(Y) is at most log₂ 16 = 4, reached by setting all positions equally often. So C = 4 − 2 = 2.",
    hints: ["How much entropy does the noise put in?", "How much can the output have at most?"],
    check: infopy(
      "round(mi(through([F(1, 16)] * 16, [[F(1, 4) if (y - x) % 16 < 4 else 0 for y in range(16)] for x in range(16)])), 9)",
    ),
  }),
  written({
    id: "cha-both",
    concept: "info.channels",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "mu-channels",
    prompt:
      "Two separate lines run side by side. One erases each bit with chance 0.4. The other flips each bit with chance 0.2, and $h(0.2) \\approx 0.722$. A use of the pair sends one bit down each. What is the capacity of the pair, in bits a use, to 3 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.878 },
    explanation: "The lines do not affect each other, so their capacities add: 0.6 + (1 − 0.722) = 0.878.",
    hints: ["Find the capacity of each line.", "What passes down one says nothing about the other, so add."],
    check: infopyr('cap(bec("0.4")) + cap(bsc("0.2"))'),
  }),
  written({
    id: "cha-code",
    concept: "info.channels",
    mode: "reasoning",
    difficulty: 1,
    slot: "mu-channels",
    prompt:
      "A channel has two inputs. `rows[0]` lists the chances of each output when 0 is sent, and `rows[1]` when 1 is sent. Define `capacity(rows, steps)`: the largest $I(X; Y)$ in bits over the inputs that send 1 with chance `0, 1/steps, 2/steps, ..., 1`.",
    question: {
      kind: "code",
      fileName: "capacity.py",
      starterCode: `import math


def capacity(rows, steps):
    return 0.0
`,
      tests: `def test_a_perfect_line():
    expect_close(capacity([[1.0, 0.0], [0.0, 1.0]], 10), 1.0, 1e-9)


def test_flips():
    expect_close(capacity([[0.9, 0.1], [0.1, 0.9]], 100), 0.5310044064, 1e-9)


def test_erasures():
    expect_close(capacity([[0.75, 0.25, 0.0], [0.0, 0.25, 0.75]], 100), 0.75, 1e-9)


def test_only_ones_flip_so_the_best_input_is_not_even():
    expect_close(capacity([[1.0, 0.0], [0.5, 0.5]], 1000), 0.3219280949, 1e-9)


def test_a_useless_line():
    expect_close(capacity([[0.3, 0.7], [0.3, 0.7]], 50), 0.0, 1e-9)


def test_a_line_that_always_lies():
    expect_close(capacity([[0.0, 1.0], [1.0, 0.0]], 2), 1.0, 1e-9)
`,
    },
    solution: `import math


def entropy(ps):
    return sum(-p * math.log2(p) for p in ps if p > 0)


def capacity(rows, steps):
    best = 0.0
    for i in range(steps + 1):
        p = i / steps
        output = [(1 - p) * a + p * b for a, b in zip(rows[0], rows[1])]
        noise = (1 - p) * entropy(rows[0]) + p * entropy(rows[1])
        best = max(best, entropy(output) - noise)
    return best
`,
    hints: [
      "For one input, find the chances of each output.",
      "I(X; Y) = H(Y) − H(Y | X). Try every step and keep the largest.",
    ],
  }),

  // Channel coding.
  written({
    id: "cod-rate",
    concept: "info.channel-coding",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "mu-coding",
    prompt: "A code sends every bit five times. What is its rate, in message bits a use?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.2 },
    wrong: ["5", "0.8", "0.5"],
    explanation: "One message bit takes 5 uses, so the rate is 1/5 = 0.2.",
    hints: ["How many uses does one message bit take?", "Message bits divided by uses."],
    check: infopy("F(1, 5)"),
  }),
  written({
    id: "cod-below",
    concept: "info.channel-coding",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "mu-coding",
    prompt:
      "A line has a capacity of 0.5 bits a use. Someone wants a rate of 0.45 with fewer than one mistake in a billion messages. What does the theorem say?",
    question: {
      kind: "choice",
      options: [
        "It is impossible, since the line is noisy",
        "It can be done, with long enough blocks",
        "It can be done only if the rate is brought down towards 0",
        "It can be done only by making the line less noisy",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "0.45 is below the capacity, so there are codes with as few mistakes as you like. The price is longer blocks, and so more delay, not a lower rate.",
    hints: ["Compare the rate with the capacity.", "What has to grow for the mistakes to fade?"],
  }),
  written({
    id: "cod-most",
    concept: "info.channel-coding",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mu-coding",
    prompt:
      "A channel has a capacity of 0.5 bits a use and is used 2000 times. About how many message bits can be sent reliably, at best?",
    question: { kind: "number" },
    key: { kind: "number", value: 1000 },
    wrong: ["4000", "2000", "500"],
    explanation: "At most nC = 2000 × 0.5 = 1000 bits.",
    hints: ["Capacity is bits for each use.", "Multiply by the uses."],
    check: infopy('2000 * num("0.5")'),
  }),
  written({
    id: "cod-patterns",
    concept: "info.channel-coding",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "mu-coding",
    prompt:
      "A block of 1000 bits crosses a line that flips each with chance 0.11, and $h(0.11) \\approx 0.5$. There are about $2^m$ likely patterns of flips. What is $m$?",
    question: { kind: "number" },
    key: { kind: "number", value: 500 },
    wrong: ["110", "1000", "890"],
    explanation: "A likely pattern has a surprise of about n h(f) = 500 bits, so there are about 2⁵⁰⁰ of them.",
    hints: ["What is the entropy of 1000 independent flips?", "A likely pattern has about that much surprise."],
    check: infopyr('1000 * ent(["0.11", "0.89"])', 0),
  }),
  written({
    id: "cod-majority",
    concept: "info.channel-coding",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 65,
    slot: "mu-coding",
    prompt:
      "Each bit is sent three times over a line that flips with chance 0.2, and the majority is taken. With what chance is a bit read wrongly?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.104 },
    wrong: ["0.008", "0.096", "0.2"],
    explanation: "It is wrong when two or three copies flip: 3 × 0.04 × 0.8 + 0.008 = 0.096 + 0.008 = 0.104.",
    hints: ["How many copies must flip for the majority to be wrong?", "Add the chances of two flips and of three."],
    check: infopy('sum(q for k, q in binom(3, "0.2").items() if k >= 2)'),
  }),
  written({
    id: "cod-uses",
    concept: "info.channel-coding",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "mu-coding",
    prompt:
      "A line flips each bit with chance 0.11, so its capacity is about 0.5 bits a use, and it is used 4000 times a second. At best, how many seconds does it take to send a message of 1,000,000 bits reliably?",
    question: { kind: "number" },
    key: { kind: "number", value: 500 },
    explanation: "It carries at most 0.5 × 4000 = 2000 message bits a second, and 1,000,000 ÷ 2000 = 500.",
    hints: ["How many message bits can get through in a second?", "Then divide."],
    check: infopy("1000000 / (4000 * F(1, 2))"),
  }),
  written({
    id: "cod-clouds",
    concept: "info.channel-coding",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "mu-coding",
    prompt:
      "A code uses words of 15 bits, and can put right any single flip. So each codeword, with the 15 words one flip away from it, has a cloud that no other codeword's cloud touches. At most how many message bits can the code carry in a word?",
    question: { kind: "number" },
    key: { kind: "number", value: 11 },
    explanation: "A cloud holds 16 = 2⁴ words, and there are 2¹⁵ words. So at most 2¹¹ clouds fit, which name 11 bits.",
    hints: ["How many words are there in one cloud?", "How many clouds of that size fit among all the words?"],
    check: infopy("math.log2(2 ** 15 // (1 + 15))"),
  }),
  written({
    id: "cod-repeat-lost",
    concept: "info.channel-coding",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "mu-coding",
    prompt:
      "A channel erases each bit with chance 0.1. A bit is repeated until the chance that every copy is lost is at most one in a million. What is the rate of this code? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{6}" },
    explanation: "0.1⁶ is one in a million, so 6 copies are sent and the rate is 1/6, far below the capacity of 0.9.",
    hints: ["With what chance are n copies all lost?", "The rate is one bit over the number of copies."],
    check: infopyq("F(1, next(n for n in range(1, 99) if 10 ** n >= 10 ** 6))"),
  }),
  written({
    id: "cod-code",
    concept: "info.channel-coding",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mu-coding",
    prompt:
      "On a line that flips fewer than half the bits, the likeliest codeword is the one nearest to what arrived. Define `decode(received, codewords)`: `received` is a string of 0s and 1s, and `codewords` a list of strings of the same length. Return the position of the codeword that differs from `received` in the fewest places, the first of them if several tie.",
    question: {
      kind: "code",
      fileName: "decode.py",
      starterCode: `def decode(received, codewords):
    return 0
`,
      tests: `def test_nothing_flipped():
    expect_equal(decode("111", ["000", "111"]), 1)


def test_a_majority_of_three():
    expect_equal(decode("101", ["000", "111"]), 1)
    expect_equal(decode("010", ["000", "111"]), 0)


def test_one_flip_in_a_longer_code():
    codewords = ["0000000", "1110000", "1001100", "0111100", "0101010", "1011010", "1100110", "0010110"]
    expect_equal(decode("1110100", codewords), 1)
    expect_equal(decode("0101011", codewords), 4)
    expect_equal(decode("0010110", codewords), 7)


def test_the_first_of_a_tie():
    expect_equal(decode("01", ["11", "00", "01"]), 2)
    expect_equal(decode("01", ["11", "00"]), 0)


def test_one_codeword():
    expect_equal(decode("1010", ["0101"]), 0)
`,
    },
    solution: `def decode(received, codewords):
    def distance(word):
        return sum(a != b for a, b in zip(received, word))

    return min(range(len(codewords)), key=lambda i: distance(codewords[i]))
`,
    hints: ["Count the places where two strings differ.", "min over the positions, with that count as the key."],
  }),
];
