import "server-only";
import { infopy, infopyq, infopyr } from "@/content/information";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Compression and language models. */
export const questions = [
  // Entropy rate.
  written({
    id: "rat-weigh",
    concept: "info.entropy-rate",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 50,
    slot: "cp-rate",
    prompt:
      "In the long run a Markov chain is in state A 75 per cent of the time, and in B the rest. The next state has 0.8 bits of entropy from A and 0.4 from B. What is the entropy rate, in bits a step?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.7 },
    wrong: ["0.6", "1.2", "0.5"],
    explanation: "Weigh each row's entropy by how often the chain is there: 0.75 × 0.8 + 0.25 × 0.4 = 0.7.",
    hints: ["How often does each row count?", "Take the average weighted by the time in each state."],
    check: infopy('avg_len(["0.75", "0.25"], [num("0.8"), num("0.4")])'),
  }),
  written({
    id: "rat-repeats",
    concept: "info.entropy-rate",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cp-rate",
    prompt:
      "A source writes each of its independent fair bits 4 times in a row, as in 0000 1111 1111 0000. What is its entropy rate, in bits for each symbol written?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["1", "4", "0"],
    explanation:
      "Four symbols hold 1 bit between them, so each holds ¼. One symbol looked at alone still seems to have 1 bit.",
    hints: ["How many new bits are there in 400 symbols?", "Divide by the number of symbols."],
    check: infopy("1000 / 4000"),
  }),
  written({
    id: "rat-longer",
    concept: "info.entropy-rate",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "cp-rate",
    prompt:
      "In a stationary source, $H(X_3 \\mid X_1, X_2) = 2.1$ bits. What can be said of $H(X_6 \\mid X_1, \\dots, X_5)$?",
    question: {
      kind: "choice",
      options: ["It is exactly 2.1", "It is at least 2.1", "It is at most 2.1", "Nothing without the chances"],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation: "It knows five symbols of the past instead of two, and knowing more never raises an entropy.",
    hints: ["Which of the two knows more of the past?", "What does knowing more do to an entropy?"],
  }),
  written({
    id: "rat-text",
    concept: "info.entropy-rate",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cp-rate",
    prompt: "A long text has 5000 letters and an entropy rate of 1.2 bits a letter. About how many bits does it hold?",
    question: { kind: "number" },
    key: { kind: "number", value: 6000 },
    wrong: ["23500", "5000", "4167"],
    explanation: "5000 × 1.2 = 6000 bits, or 750 bytes.",
    hints: ["The rate is bits for each letter.", "Multiply."],
    check: infopy('5000 * num("1.2")'),
  }),
  written({
    id: "rat-context",
    concept: "info.entropy-rate",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "cp-rate",
    prompt:
      "In some language a letter has 4.1 bits of entropy by itself, and 3.3 bits once the letter before it is known. How many bits does one letter say about the next?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.8 },
    wrong: ["3.3", "7.4", "4.1"],
    explanation: "It is their mutual information, 4.1 − 3.3 = 0.8: what one letter of context is worth.",
    hints: ["How much does the entropy fall when the letter before is known?", "This is a mutual information."],
    check: infopy('num("4.1") - num("3.3")'),
  }),
  written({
    id: "rat-two",
    concept: "info.entropy-rate",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "cp-rate",
    prompt:
      "A chain has states 0 and 1. From 0 it always goes to 1. From 1 it goes to 0 or stays, each with chance $\\frac12$. What is its exact entropy rate, in bits a step?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{2}{3}" },
    explanation:
      "In the long run it enters 0 as often as it leaves: π₀ = ½ π₁, so π = (⅓, ⅔). The rows have entropies 0 and 1, and the rate is ⅔.",
    hints: ["What share of the time is it in each state?", "From which state is the next step uncertain?"],
    check: infopyq("F(round(rate([[0, 1], [F(1, 2), F(1, 2)]]) * 3), 3)"),
  }),
  written({
    id: "rat-sticky",
    concept: "info.entropy-rate",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "cp-rate",
    prompt:
      "A switch is on or off. Each minute it changes with chance 0.2, whichever way it stands. Take $h(0.2) \\approx 0.722$. In the long run, what is the mutual information between one minute and the next in bits, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.28 },
    explanation:
      "By symmetry it is on half the time, so one minute has 1 bit. Given the minute before, 0.722 are left. The difference is 0.278.",
    hints: ["How much of the time is the switch on?", "Take the entropy rate from the entropy of one minute."],
    check: infopyr('(lambda P: ent(station(P)) - rate(P))([["0.8", "0.2"], ["0.2", "0.8"]])', 2),
  }),
  written({
    id: "rat-walk",
    concept: "info.entropy-rate",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "cp-rate",
    prompt:
      "A counter goes round a ring of 12 squares. At each step it stays with chance $\\frac12$, moves one square on with chance $\\frac14$, and one square back with chance $\\frac14$. What is the entropy rate of its position, in bits a step?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.5 },
    explanation:
      "From every square the next step has chances ½, ¼, ¼, which is 1.5 bits, so the average is 1.5 whatever the shares. The position alone would have log₂ 12 = 3.58.",
    hints: ["Does the entropy of a step depend on the square?", "An average of equal numbers is that number."],
    check: infopy(
      "rate([[F(1, 2) if j == i else F(1, 4) if (j - i) % 12 in (1, 11) else 0 for j in range(12)] for i in range(12)])",
    ),
  }),
  written({
    id: "rat-code",
    concept: "info.entropy-rate",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cp-rate",
    prompt:
      "Define `entropy_rate(rows)`: the entropy rate, in bits a step, of a Markov chain, where `rows[i][j]` is the chance of going from state `i` to state `j`. Every state can be reached from every other, and wherever the chain starts it settles into the same long-run shares.",
    question: {
      kind: "code",
      fileName: "entropy_rate.py",
      starterCode: `import math


def entropy_rate(rows):
    return 0.0
`,
      tests: `def test_dry_and_wet_days():
    expect_close(entropy_rate([[0.9, 0.1], [0.5, 0.5]]), 0.557496328, 1e-8)


def test_a_fair_coin_has_no_memory():
    expect_close(entropy_rate([[0.5, 0.5], [0.5, 0.5]]), 1.0, 1e-9)


def test_one_state_that_is_certain():
    expect_close(entropy_rate([[0.0, 1.0], [0.5, 0.5]]), 2 / 3, 1e-8)


def test_three_states():
    rows = [[0.5, 0.25, 0.25], [0.0, 0.5, 0.5], [1.0, 0.0, 0.0]]
    expect_close(entropy_rate(rows), 1.0, 1e-8)


def test_the_shares_are_not_even():
    expect_close(entropy_rate([[0.99, 0.01], [0.1, 0.9]]), 0.1160842684, 1e-8)
`,
    },
    solution: `import math


def entropy(ps):
    return sum(-p * math.log2(p) for p in ps if p > 0)


def entropy_rate(rows):
    n = len(rows)
    shares = [1 / n] * n
    for _ in range(2000):
        shares = [sum(shares[i] * rows[i][j] for i in range(n)) for j in range(n)]
    return sum(share * entropy(row) for share, row in zip(shares, rows))
`,
    hints: [
      "Find the long-run shares first. Stepping any starting shares forward many times will do.",
      "Then weigh the entropy of each row by its share.",
    ],
  }),

  // Arithmetic coding.
  written({
    id: "ari-width",
    concept: "info.arithmetic-coding",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "cp-coder",
    prompt:
      "A model gives $a$, $b$ and $c$ chances of 0.5, 0.3 and 0.2 at every step. How wide is the interval that is left after the message $bca$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.03 },
    wrong: ["1", "0.5", "0.333"],
    explanation: "Each letter multiplies the width by its chance: 0.3 × 0.2 × 0.5 = 0.03, the chance of the message.",
    hints: ["What does each letter do to the width?", "Multiply the chances."],
    check: infopy('(lambda i: i[1] - i[0])(interval({"a": "0.5", "b": "0.3", "c": "0.2"}, "bca"))'),
  }),
  written({
    id: "ari-size",
    concept: "info.arithmetic-coding",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cp-coder",
    prompt:
      "A message has 600 symbols, and the model gives each one, as it comes, a chance of $\\frac18$. About how many bits does arithmetic coding need for it?",
    question: { kind: "number" },
    key: { kind: "number", value: 1800 },
    wrong: ["4800", "75", "600"],
    explanation:
      "Each symbol has a surprise of 3 bits, and 600 × 3 = 1800. The overhead for the whole message is less than 2 bits.",
    hints: ["What is the surprise of one symbol?", "Surprises add."],
    check: infopy('600 * bits("1/8")'),
  }),
  written({
    id: "ari-cut",
    concept: "info.arithmetic-coding",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "cp-coder",
    prompt:
      "So far a message has left the interval from 0.2 to 0.7. Next come $a$ with chance 0.6 or $b$ with chance 0.4, and $a$ takes the lower part. Where does the part of $a$ end?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["0.6", "0.42", "0.8"],
    explanation: "The interval is 0.5 wide, and a gets 0.6 of that: 0.3. It runs from 0.2 to 0.5.",
    hints: ["How wide is the interval now?", "a takes 0.6 of that width, from the bottom."],
    check: infopy('num("0.2") + num("0.6") * (num("0.7") - num("0.2"))'),
  }),
  written({
    id: "ari-read",
    concept: "info.arithmetic-coding",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 70,
    slot: "cp-coder",
    prompt:
      "A model gives $a$, $b$ and $c$ chances of 0.5, 0.3 and 0.2 at every step, with their parts in that order from the bottom. The sender names the number 0.6. What are the first two letters?",
    question: { kind: "choice", options: ["$ab$", "$ba$", "$bb$", "$bc$"] },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation: "0.6 lies in b's part, from 0.5 to 0.8. Inside it a takes 0.5 to 0.65, which holds 0.6 again.",
    hints: ["Which letter's part holds 0.6?", "Cut that part in the same way, and look again."],
  }),
  written({
    id: "ari-likely",
    concept: "info.arithmetic-coding",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "cp-coder",
    prompt:
      "A symbol has chance 0.99. Why does arithmetic coding spend far less on it than Huffman's code for single symbols?",
    question: {
      kind: "choice",
      options: [
        "It leaves likely symbols out and guesses them back",
        "It sorts the symbols before it codes them",
        "It codes the same symbols with fewer mistakes",
        "It needs no whole number of bits for each symbol, only for the message",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "The symbol only shrinks the interval by a factor of 0.99, which adds 0.0145 bits to the message. A codeword of its own needs at least 1 bit.",
    hints: ["What is the shortest codeword a symbol can have?", "Where does arithmetic coding round?"],
  }),
  written({
    id: "ari-shared",
    concept: "info.arithmetic-coding",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "cp-coder",
    prompt:
      "A language model drives an arithmetic coder. What must the receiver have, besides the bits, to get the text back?",
    question: {
      kind: "choice",
      options: [
        "The same model, giving exactly the same chances",
        "A table with a codeword for every token",
        "The chances of every token, sent along with the bits",
        "Nothing else",
      ],
    },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "The receiver decodes a token, feeds it to its own copy of the model, and gets the chances for the next. They must match the sender's to the last digit.",
    hints: ["How does the receiver know where to cut the interval?", "The chances depend only on the text so far."],
  }),
  written({
    id: "ari-exact",
    concept: "info.arithmetic-coding",
    mode: "reasoning",
    difficulty: 0,
    seconds: 65,
    slot: "cp-coder",
    prompt:
      "A model gives $a$, $b$ and $c$ chances of $\\frac12$, $\\frac14$ and $\\frac14$ at every step. What is the exact width of the interval that is left after $acba$?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{64}" },
    explanation: "The surprises are 1 + 2 + 2 + 1 = 6 bits, so the width is 2⁻⁶ = 1/64.",
    hints: ["The width is the chance of the message.", "Or add the surprises, and take 2 to minus that."],
    check: infopyq("(lambda i: i[1] - i[0])(interval({'a': F(1, 2), 'b': F(1, 4), 'c': F(1, 4)}, 'acba'))"),
  }),
  written({
    id: "ari-fewest",
    concept: "info.arithmetic-coding",
    mode: "reasoning",
    difficulty: 1,
    seconds: 110,
    slot: "cp-coder",
    prompt:
      "A message has left the interval from 0.6 to 0.78. A string of bits names it if all numbers whose bits begin with that string lie inside, as 1 would stand for everything from 0.5 to 1. What is the least number of bits that names it?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "Two bits give quarters: 0.5 to 0.75 starts too early, and 0.75 to 1 ends too late. Three bits give eighths, and 101 covers 0.625 to 0.75, which is inside.",
    hints: ["Which stretches can two bits stand for?", "Try the eighths."],
    check: infopy('len(shortest(num("0.6"), num("0.78")))'),
  }),
  written({
    id: "ari-thousand",
    concept: "info.arithmetic-coding",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 90,
    slot: "cp-coder",
    prompt:
      "A log has 1000 entries: 990 say that all is well, and 10 raise an alarm. The model gives these chances of 0.99 and 0.01 at every entry. Take $\\log_2\\frac{1}{0.99} \\approx 0.0145$ and $\\log_2 100 \\approx 6.644$. What is the surprise of the whole log in bits, to the nearest whole number?",
    question: { kind: "number" },
    key: { kind: "number", value: 81 },
    explanation: "990 × 0.0145 + 10 × 6.644 = 14.4 + 66.4 = 80.8. A codeword for each entry would take 1000 bits.",
    hints: ["Add the surprises of all the entries.", "990 are small, and 10 are large."],
    check: infopyr('990 * bits("0.99") + 10 * bits("0.01")', 0),
  }),
  written({
    id: "ari-code",
    concept: "info.arithmetic-coding",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cp-coder",
    prompt:
      "Define `interval(predict, message)` for an arithmetic coder. `predict(past)` takes the letters so far, as a string, and returns a dictionary from each letter that may come next to its chance, a `Fraction`. The parts are laid out from the bottom in the order of the dictionary. Return the low and the high end of the interval that the message leaves, as a pair of `Fraction`s.",
    question: {
      kind: "code",
      fileName: "interval.py",
      starterCode: `from fractions import Fraction


def interval(predict, message):
    return Fraction(0), Fraction(1)
`,
      tests: `F = Fraction


def fixed(past):
    return {"a": F(7, 10), "b": F(2, 10), "c": F(1, 10)}


def sticky(past):
    if past == "":
        return {"x": F(1, 2), "y": F(1, 2)}
    other = "y" if past[-1] == "x" else "x"
    return {past[-1]: F(3, 4), other: F(1, 4)}


def test_no_letters_yet():
    expect_equal(interval(fixed, ""), (F(0), F(1)))


def test_the_same_chances_at_every_step():
    expect_equal(interval(fixed, "aab"), (F(343, 1000), F(441, 1000)))
    expect_equal(interval(fixed, "cb"), (F(97, 100), F(99, 100)))


def test_chances_that_depend_on_the_past():
    expect_equal(interval(sticky, "xx"), (F(0), F(3, 8)))
    expect_equal(interval(sticky, "xy"), (F(3, 8), F(1, 2)))
    expect_equal(interval(sticky, "yyx"), (F(25, 32), F(7, 8)))


def test_the_width_is_the_chance_of_the_message():
    low, high = interval(sticky, "xxxxyyyy")
    expect_equal(high - low, F(1, 2) * F(3, 4) ** 6 * F(1, 4))
`,
    },
    solution: `from fractions import Fraction


def interval(predict, message):
    low, width = Fraction(0), Fraction(1)
    for i, letter in enumerate(message):
        for other, chance in predict(message[:i]).items():
            if other == letter:
                width *= chance
                break
            low += width * chance
    return low, low + width
`,
    hints: [
      "Keep the low end and the width.",
      "Walk through the parts from the bottom, moving the low end up, until you reach the letter.",
    ],
  }),
  written({
    id: "ari-prove",
    concept: "info.arithmetic-coding",
    mode: "reasoning",
    difficulty: 1,
    slot: "cp-prove",
    ...proof(
      "Let $q_1, \\dots, q_k$ be models, each a distribution over all messages of $n$ symbols, and let $q(x) = \\frac1k\\sum_{i=1}^{k} q_i(x)$. Prove that $q$ is a distribution, and that on every message $x$ its surprise is at most $\\log_2 k$ bits more than that of whichever of the $k$ models is best for $x$. Then say what this costs for each symbol as $n$ grows, with $k$ fixed.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide: "Shows that q(x) ≥ 0 and that the sum over all messages is 1, by swapping the two sums.",
            concepts: ["info.arithmetic-coding"],
          },
          {
            criterion: "strategy",
            guide: "Bounds q(x) from below by one term, q(x) ≥ (1/k) q_b(x), where b is the best model for x.",
            concepts: ["info.surprise"],
          },
          {
            criterion: "justified",
            guide:
              "Says why the other terms can be dropped (none is negative), why the logarithm keeps the order, and that x was any message, with b allowed to depend on it.",
            concepts: ["info.surprise", "info.arithmetic-coding"],
          },
          {
            criterion: "conclusion",
            guide: "Gets log 1/q(x) ≤ log 1/q_b(x) + log k, and says that (log k)/n goes to 0 as n grows.",
            concepts: ["info.arithmetic-coding", "info.entropy-rate"],
          },
        ],
        solution: [
          "Each $q_i(x) \\ge 0$, so $q(x) \\ge 0$. And $\\sum_x q(x) = \\frac1k\\sum_i\\sum_x q_i(x) = \\frac1k \\cdot k = 1$. So $q$ is a distribution.",
          "Fix any message $x$, and let $q_b$ be the model that gives it the largest chance, and so the least surprise. Which one that is may depend on $x$.",
          "No term of the sum is negative, so dropping all but one can only make it smaller: $q(x) \\ge \\frac1k q_b(x)$.",
          "If $q_b(x) = 0$, every model has infinite surprise at $x$ and there is nothing to prove. Otherwise, as the logarithm is increasing, $\\log_2\\frac{1}{q(x)} \\le \\log_2\\frac{k}{q_b(x)} = \\log_2\\frac{1}{q_b(x)} + \\log_2 k$.",
          "The extra cost is at most $\\log_2 k$ bits for the whole message, so at most $\\frac{\\log_2 k}{n}$ for each symbol. With $k$ fixed this goes to 0 as $n$ grows: in the long run, not knowing in advance which model is best costs nothing. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "q is an average of nonnegative numbers, so it is nonnegative, and Σₓ q(x) = (1/k) Σᵢ Σₓ qᵢ(x) = (1/k) k = 1.",
              "Take any x and let b be the index with the largest q_b(x). All terms are ≥ 0, so q(x) ≥ q_b(x)/k.",
              "log is increasing, so log 1/q(x) ≤ log k/q_b(x) = log 1/q_b(x) + log k.",
              "That is at most log k bits in all, or (log k)/n a symbol, which tends to 0.",
            ].join("\n"),
            scores: { definitions: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "not shown to be a distribution",
            answer: [
              "q is an average of distributions, so it is a distribution.",
              "For any message x let q_b be the best model. Since the other terms are not negative, q(x) ≥ q_b(x)/k.",
              "Taking logs, −log q(x) ≤ −log q_b(x) + log k, as log is increasing.",
              "Per symbol the cost is log k / n, and that goes to 0.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "convexity the wrong way",
            answer: [
              "Σₓ q(x) = 1 because each qᵢ sums to 1.",
              "log 1/q(x) is the average of the log 1/qᵢ(x), since q is the average of the qᵢ.",
              "An average is at most the largest, so it is within log k of the best one.",
              "So the cost is log k in all.",
            ].join("\n"),
            scores: { definitions: 1, strategy: 0, justified: 0, conclusion: 0 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "The average holds the best model as one of its terms. What do the other terms do to it?",
          "A factor of 1/k in the chance is how many bits of surprise?",
        ],
      },
    ),
  }),

  // Perplexity and bits per byte.
  written({
    id: "per-loss",
    concept: "info.perplexity",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "cp-perplexity",
    prompt: "A model's loss is 5 bits a token. What is its perplexity?",
    question: { kind: "number" },
    key: { kind: "number", value: 32 },
    wrong: ["5", "10", "25"],
    explanation: "2⁵ = 32: it is as unsure as if it chose evenly among 32 tokens.",
    hints: [
      "Perplexity is 2 to the power of the loss in bits.",
      "Among how many equal choices is the surprise 5 bits?",
    ],
    check: infopy('perp(["1/32"])'),
  }),
  written({
    id: "per-byte",
    concept: "info.perplexity",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "cp-perplexity",
    prompt:
      "A model's loss is 2.4 bits a token, and a token covers 4 bytes on average. How many bits per byte is that?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    wrong: ["9.6", "0.3", "1.67"],
    explanation: "The 2.4 bits are spread over 4 bytes: 0.6 for each.",
    hints: ["How many bytes share the 2.4 bits?", "Divide."],
    check: infopy('num("2.4") / 4'),
  }),
  written({
    id: "per-times",
    concept: "info.perplexity",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cp-perplexity",
    prompt:
      "A model scores 0.8 bits per byte on a text. Used as a compressor, how many times smaller does it make the text?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["0.1", "6.4", "1.25"],
    explanation: "A byte of text takes 8 bits as it stands and 0.8 when coded: 8 ÷ 0.8 = 10.",
    hints: ["How many bits does a byte of text take now?", "Compare that with 0.8."],
    check: infopy('8 / num("0.8")'),
  }),
  written({
    id: "per-pair",
    concept: "info.perplexity",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 55,
    slot: "cp-perplexity",
    prompt:
      "A text has two tokens. The model gave them chances of $\\frac12$ and $\\frac18$. What is its perplexity on the text?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["5", "16", "3.2"],
    explanation:
      "The surprises are 1 and 3 bits, 2 on average, and 2² = 4. Averaging 2 and 8 to get 5 is the wrong average.",
    hints: ["What is the surprise of each token?", "Average the surprises first, then take 2 to that power."],
    check: infopy('perp(["1/2", "1/8"])'),
  }),
  written({
    id: "per-nats",
    concept: "info.perplexity",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "cp-perplexity",
    prompt: "A training log shows a loss of $\\ln 20 \\approx 2.996$ nats a token. What is the perplexity?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    wrong: ["7.98", "2.996", "10"],
    explanation:
      "With nats the base is e, and e to the power ln 20 is 20. Using 2 as the base, which gives 7.98, mixes the units.",
    hints: ["Which base goes with nats?", "What does e do to ln 20?"],
    check: infopy("round(math.exp(math.log(20)), 9)"),
  }),
  written({
    id: "per-fair",
    concept: "info.perplexity",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "cp-perplexity",
    prompt:
      "Two language models cut text into tokens in different ways. Which number tells you fairly which one predicts a text better?",
    question: {
      kind: "choice",
      options: [
        "The loss for each token",
        "The perplexity",
        "The bits per byte of the text",
        "The number of tokens in the text",
      ],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "A tokeniser with long tokens has fewer but harder guesses. The bytes of the text are the same for both, so the total surprise over the bytes can be compared.",
    hints: ["Which of these depends on how the text is cut?", "What is the same for both models?"],
  }),
  written({
    id: "per-convert",
    concept: "info.perplexity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "cp-perplexity",
    prompt:
      "A model's loss is 2.079 nats a token, and a token covers 4 bytes on average. Take $\\ln 2 \\approx 0.693$. How many bits per byte is that, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.75 },
    explanation: "2.079 ÷ 0.693 = 3 bits a token, over 4 bytes: 0.75.",
    hints: ["How many nats are there in a bit?", "Turn the loss into bits, then spread it over the bytes."],
    check: infopyr("2.079 / math.log(2) / 4", 2),
  }),
  written({
    id: "per-file",
    concept: "info.perplexity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "cp-perplexity",
    prompt:
      "A text of 900,000 bytes is cut into 200,000 tokens. A model with a loss of 3.6 bits a token drives an arithmetic coder over it. About how many bytes does the compressed text take?",
    question: { kind: "number" },
    key: { kind: "number", value: 90000 },
    explanation: "200,000 × 3.6 = 720,000 bits, which is 90,000 bytes: a tenth of the text.",
    hints: ["What is the total surprise in bits?", "The answer is wanted in bytes."],
    check: infopy('200000 * num("3.6") / 8'),
  }),
  written({
    id: "per-fourth",
    concept: "info.perplexity",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 85,
    slot: "cp-perplexity",
    prompt:
      "A model gave the first three tokens of a text chances of $\\frac12$, $\\frac12$ and $\\frac18$. Its perplexity on all four tokens is 4. What chance did it give the fourth? Give an exact fraction.",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{1}{8}" },
    explanation:
      "A perplexity of 4 is 2 bits a token, 8 bits in all. The first three have 1 + 1 + 3 = 5, so the fourth has 3 bits: ⅛.",
    hints: ["How many bits of surprise do the four tokens have in all?", "How many of them are left for the fourth?"],
    check: infopyq('next(F(1, n) for n in range(2, 99) if abs(perp(["1/2", "1/2", "1/8", F(1, n)]) - 4) < 1e-9)'),
  }),
  written({
    id: "per-code",
    concept: "info.perplexity",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cp-perplexity",
    prompt:
      "Define `bits_per_byte(chances, text)`, where `chances` lists the chance the model gave each token of `text`, as it came. The bytes are those of the text in UTF-8. If any token had a chance of 0, return `math.inf`.",
    question: {
      kind: "code",
      fileName: "bits_per_byte.py",
      starterCode: `import math


def bits_per_byte(chances, text):
    return 0.0
`,
      tests: `def test_one_token():
    expect_close(bits_per_byte([0.25], "cats"), 0.5, 1e-9)


def test_three_tokens():
    expect_close(bits_per_byte([0.5, 0.125, 0.25], "the cat"), 6 / 7, 1e-9)


def test_letters_of_more_than_one_byte():
    expect_close(bits_per_byte([0.5, 0.5], "\\u00e9t\\u00e9"), 0.4, 1e-9)
    expect_close(bits_per_byte([0.125], "\\u0915"), 1.0, 1e-9)


def test_a_token_that_was_sure():
    expect_close(bits_per_byte([1.0, 0.0625], "queen"), 0.8, 1e-9)


def test_a_token_held_to_be_impossible():
    expect_equal(bits_per_byte([0.5, 0.0], "oh no"), math.inf)


def test_a_long_text_does_not_run_out_of_float():
    expect_close(bits_per_byte([0.001] * 1000, "word " * 1000), 1.9931568569, 1e-9)
`,
    },
    solution: `import math


def bits_per_byte(chances, text):
    if 0 in chances:
        return math.inf
    total = sum(-math.log2(p) for p in chances)
    return total / len(text.encode("utf-8"))
`,
    hints: [
      "Add the surprises, not the chances. A product of a thousand chances would shrink to 0.",
      "len of the text counts characters. Encode it first.",
    ],
  }),
];
