import "server-only";
import { infopy, infopyq, infopyr } from "@/content/information";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

/** The questions written for Source coding. */
export const questions = [
  // Prefix codes.
  written({
    id: "pre-which",
    concept: "info.prefix-codes",
    mode: "fluency",
    difficulty: -1,
    seconds: 45,
    slot: "co-prefix",
    prompt: "Which of these is a prefix code?",
    question: {
      kind: "choice",
      options: ["0, 01, 11", "10, 11, 100", "01, 10, 110, 111", "00, 11, 110"],
    },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "No codeword of 01, 10, 110, 111 begins another. In the others 0 begins 01, 10 begins 100, and 11 begins 110.",
    hints: ["Look for a codeword that another one starts with.", "Check each short codeword against the longer ones."],
  }),
  written({
    id: "pre-sum",
    concept: "info.prefix-codes",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "co-prefix",
    prompt: "The codewords of a prefix code have lengths 1, 2 and 4. What is Kraft's sum $\\sum_i 2^{-l_i}$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.8125 },
    wrong: ["1", "0.875", "7"],
    explanation: "½ + ¼ + 1/16 = 0.8125. The other 0.1875 of the tree is still free.",
    hints: ["A codeword of length l takes up 2⁻ˡ of the tree.", "Add the three shares."],
    check: infopy("kraft([1, 2, 4])"),
  }),
  written({
    id: "pre-room",
    concept: "info.prefix-codes",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "co-prefix",
    prompt:
      "A prefix code already has the codewords 00, 01 and 10. At most how many codewords of length 5 can be added to it?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["32", "1", "4"],
    explanation:
      "A quarter of the tree is free, the part that starts with 11. A quarter of the 32 strings of length 5 is 8.",
    hints: ["What share of the tree is still free?", "Each new codeword takes up 1/32."],
    check: infopy("(1 - kraft([2, 2, 2])) * 32"),
  }),
  written({
    id: "pre-impossible",
    concept: "info.prefix-codes",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "co-prefix",
    prompt: "Which of these cannot be the lengths of the codewords of a prefix code?",
    question: { kind: "choice", options: ["1, 2, 3, 3", "1, 3, 3, 3, 3", "2, 2, 2, 2", "1, 2, 2, 3"] },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation: "½ + ¼ + ¼ + ⅛ is more than 1. The other three all add to exactly 1.",
    hints: ["Work out Kraft's sum for each.", "Which sum goes over 1?"],
  }),
  written({
    id: "pre-readings",
    concept: "info.prefix-codes",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "co-prefix",
    prompt: "A code has $a = 0$, $b = 01$ and $c = 10$. In how many ways can the bits 01010 be read?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["1", "2", "4"],
    explanation: "As acc (0, 10, 10), as bac (01, 0, 10) and as bba (01, 01, 0). A prefix code would leave just one.",
    hints: ["Start with 0, or with 01.", "Follow each start through to the end."],
    check: infopy('ways(["0", "01", "10"], "01010")'),
  }),
  written({
    id: "pre-most",
    concept: "info.prefix-codes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "co-prefix",
    prompt:
      "A prefix code has one codeword of length 1 and one of length 3, and all its others have length 6. At most how many codewords does it have in all?",
    question: { kind: "number" },
    key: { kind: "number", value: 26 },
    explanation:
      "1 − ½ − ⅛ = ⅜ of the tree is free, and each long codeword takes 1/64 of it: 24. With the first two, 26.",
    hints: ["What share of the tree do the first two leave?", "Do not forget to count those two."],
    check: infopy("2 + (1 - kraft([1, 3])) * 64"),
  }),
  written({
    id: "pre-ternary",
    concept: "info.prefix-codes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 85,
    slot: "co-prefix",
    prompt:
      "A code writes its codewords with three digits, 0, 1 and 2, and no codeword begins another. Two codewords have length 1. At most how many can have length 4?",
    question: { kind: "number" },
    key: { kind: "number", value: 27 },
    explanation:
      "Each digit now splits the tree in three. Two codewords of length 1 take two thirds, and a third of the 3⁴ = 81 strings of length 4 is 27.",
    hints: ["Into how many branches does the tree split at each step now?", "A codeword of length l takes up 3⁻ˡ."],
    check: infopy("(1 - kraft([1, 1], 3)) * 81"),
  }),
  written({
    id: "pre-tosses",
    concept: "info.prefix-codes",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 85,
    slot: "co-prefix",
    prompt:
      "The codewords of a prefix code have lengths 2, 3, 3 and 4. A fair coin is tossed four times, and the tosses are written as bits. What is the exact chance that they do not begin with any codeword?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{7}{16}" },
    explanation:
      "The tosses begin with a codeword of length l with chance 2⁻ˡ, and never with two of them. So the chance that they begin with one is ¼ + ⅛ + ⅛ + 1/16 = 9/16.",
    hints: [
      "With what chance do the tosses begin with a given codeword of length 3?",
      "Can they begin with two different codewords?",
    ],
    check: infopyq("1 - kraft([2, 3, 3, 4])"),
  }),
  written({
    id: "pre-code",
    concept: "info.prefix-codes",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "co-prefix",
    prompt:
      "Define `read(bits, code)`, where `code` maps each symbol to its codeword in a prefix code. Return the message as a string. If the bits stop in the middle of a codeword, return `None`.",
    question: {
      kind: "code",
      fileName: "read.py",
      starterCode: `def read(bits, code):
    return ""
`,
      tests: `CODE = {"a": "0", "b": "10", "c": "110", "d": "111"}


def test_a_short_message():
    expect_equal(read("0101110", CODE), "abda")


def test_every_message_comes_back():
    for message in ["a", "dddd", "abcdabcd", "ccab", "bad"]:
        expect_equal(read("".join(CODE[s] for s in message), CODE), message)


def test_another_code():
    expect_equal(read("0001101101", {"x": "00", "y": "01", "z": "1"}), "xyzyzy")


def test_no_bits_at_all():
    expect_equal(read("", CODE), "")


def test_bits_that_stop_short():
    expect_equal(read("01011", CODE), None)
    expect_equal(read("1", CODE), None)
`,
    },
    solution: `def read(bits, code):
    symbols = {word: symbol for symbol, word in code.items()}
    message, word = "", ""
    for bit in bits:
        word += bit
        if word in symbols:
            message += symbols[word]
            word = ""
    return None if word else message
`,
    hints: [
      "Turn the code round, so that you can look a codeword up.",
      "Collect bits until they spell a codeword, then start afresh.",
    ],
  }),

  // The source coding theorem.
  written({
    id: "src-average",
    concept: "info.source-coding",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "co-limit",
    prompt:
      "Three symbols have chances 0.6, 0.3 and 0.1, and codewords of lengths 1, 2 and 2. How many bits a symbol does the code use on average?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.4 },
    wrong: ["1.67", "5", "1.3"],
    explanation: "0.6 × 1 + 0.3 × 2 + 0.1 × 2 = 1.4.",
    hints: ["Weigh each length by how often it is used.", "Add chance times length."],
    check: infopy('avg_len(["0.6", "0.3", "0.1"], [1, 2, 2])'),
  }),
  written({
    id: "src-impossible",
    concept: "info.source-coding",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "co-limit",
    prompt:
      "Symbols have an entropy of 2.3 bits, and each gets its own codeword in a prefix code. Which average length is impossible?",
    question: { kind: "choice", options: ["2.2 bits", "2.4 bits", "3 bits", "3.4 bits"] },
    key: { kind: "choice", correct: 0, options: 4 },
    explanation:
      "No prefix code averages less than the entropy. It is easy to do worse, so 3.4 is possible, if careless.",
    hints: ["Which way does the bound go?", "A bad code can be as long as you like."],
  }),
  written({
    id: "src-length",
    concept: "info.source-coding",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "co-limit",
    prompt:
      "A code gives each symbol a codeword as long as its surprise, rounded up. How long is the codeword of a symbol with chance 0.05?",
    question: { kind: "number" },
    key: { kind: "number", value: 5 },
    wrong: ["4", "20", "6"],
    explanation: "1/0.05 = 20 lies between 2⁴ and 2⁵, so the surprise is 4.32 bits, which rounds up to 5.",
    hints: ["Between which powers of 2 does 1/0.05 lie?", "Round up."],
    check: infopy('math.ceil(bits("0.05"))'),
  }),
  written({
    id: "src-wrong-model",
    concept: "info.source-coding",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 65,
    slot: "co-limit",
    prompt:
      "A code with lengths 1, 2 and 2 was built for chances $\\frac12$, $\\frac14$, $\\frac14$. The true chances turn out to be $\\frac14$, $\\frac14$, $\\frac12$. How many bits a symbol are wasted on average?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.25 },
    wrong: ["1.75", "0", "0.5"],
    explanation:
      "It now averages ¼ + ½ + 1 = 1.75 bits, against an entropy of 1.5. The waste, 0.25, is the divergence D(p ‖ q).",
    hints: ["What does the code average under the true chances?", "Compare that with the entropy of the truth."],
    check: infopy('kl(["1/4", "1/4", "1/2"], ["1/2", "1/4", "1/4"])'),
  }),
  written({
    id: "src-blocks",
    concept: "info.source-coding",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "co-limit",
    prompt:
      "Independent symbols have an entropy of 1.2 bits each. They are coded in blocks of 10. The theorem promises a code that uses fewer than how many bits a symbol?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.3 },
    wrong: ["2.2", "13", "1.21"],
    explanation: "A block has 12 bits of entropy, so some code takes fewer than 13 bits a block: 1.3 for each symbol.",
    hints: ["What is the entropy of a block of 10?", "The extra bit is shared by the whole block."],
    check: infopy('(10 * num("1.2") + 1) / 10'),
  }),
  written({
    id: "src-every-file",
    concept: "info.source-coding",
    mode: "fluency",
    difficulty: 0,
    seconds: 55,
    slot: "co-limit",
    prompt:
      "A program is said to make every file at least one bit shorter, and to restore each one exactly. Why can it not exist?",
    question: {
      kind: "choice",
      options: [
        "It would take too long on large files",
        "There are fewer shorter files than files, so two would shrink to the same one",
        "Most files have some symbols that are more common than others",
        "Huffman's algorithm already gives the shortest file",
      ],
    },
    key: { kind: "choice", correct: 1, options: 4 },
    explanation:
      "There are 2ⁿ files of n bits and only 2ⁿ − 1 that are shorter. Real compressors make likely files shorter and unlikely ones a little longer.",
    hints: [
      "Count the files of n bits, and the files with fewer.",
      "What would two files that shrink to the same one mean?",
    ],
  }),
  written({
    id: "src-book",
    concept: "info.source-coding",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "co-limit",
    prompt:
      "A file has 600,000 characters, stored in one byte each. The characters are independent, with an entropy of 4.4 bits each. Down to how many bytes, at the very least, can the file be squeezed on average?",
    question: { kind: "number" },
    key: { kind: "number", value: 330000 },
    explanation: "600,000 × 4.4 = 2,640,000 bits, which is 330,000 bytes: 55 per cent of the file.",
    hints: ["How many bits of entropy are in the whole file?", "A byte is 8 bits."],
    check: infopy('600000 * num("4.4") / 8'),
  }),
  written({
    id: "src-pairs",
    concept: "info.source-coding",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "co-limit",
    prompt:
      "A coin lands heads with chance 0.8. Its tosses are coded two at a time: HH, HT, TH and TT get codewords of lengths 1, 2, 3 and 3. How many bits a toss is that, on average?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.78 },
    explanation:
      "The pairs have chances 0.64, 0.16, 0.16 and 0.04, so a pair takes 0.64 + 0.32 + 0.48 + 0.12 = 1.56 bits, and a toss half of that. The entropy is 0.722.",
    hints: ["Find the chance of each pair.", "A codeword covers two tosses."],
    check: infopy('avg_len(["0.64", "0.16", "0.16", "0.04"], [1, 2, 3, 3]) / 2'),
  }),
  written({
    id: "src-and-channel",
    concept: "info.source-coding",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 85,
    slot: "co-limit",
    prompt:
      "A sensor gives one of four readings, with chances $\\frac12$, $\\frac14$, $\\frac18$ and $\\frac18$. They go down a line that erases each bit with chance 0.3. At best, how many uses of the line does each reading take, in the long run?",
    question: { kind: "number" },
    key: { kind: "number", value: 2.5 },
    explanation: "A reading has 1.75 bits of entropy, and the line carries 0.7 bits a use: 1.75 ÷ 0.7 = 2.5.",
    hints: ["How far can the readings be squeezed?", "How many bits does one use of the line carry reliably?"],
    check: infopy('ent(["1/2", "1/4", "1/8", "1/8"]) / 0.7'),
  }),
  written({
    id: "src-code",
    concept: "info.source-coding",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "co-limit",
    prompt:
      "Define `waste(ps, lengths)`: how many bits a symbol a prefix code with these codeword lengths uses, on average, beyond the entropy of the chances `ps`. If no prefix code has these lengths, return `None`.",
    question: {
      kind: "code",
      fileName: "waste.py",
      starterCode: `import math


def waste(ps, lengths):
    return 0.0
`,
      tests: `def test_a_code_with_no_waste():
    expect_close(waste([0.5, 0.25, 0.125, 0.125], [1, 2, 3, 3]), 0.0, 1e-9)


def test_two_bits_for_everything():
    expect_close(waste([0.5, 0.25, 0.125, 0.125], [2, 2, 2, 2]), 0.25, 1e-9)


def test_a_lopsided_coin():
    expect_close(waste([0.9, 0.1], [1, 1]), 0.5310044064, 1e-9)


def test_lengths_that_do_not_fit():
    expect_equal(waste([0.4, 0.3, 0.3], [1, 1, 2]), None)
    expect_equal(waste([0.25, 0.25, 0.25, 0.25], [1, 2, 2, 3]), None)


def test_a_tree_with_room_to_spare():
    expect_close(waste([0.5, 0.5], [2, 3]), 1.5, 1e-9)


def test_a_symbol_that_never_comes_up():
    expect_close(waste([0.5, 0.5, 0.0], [1, 2, 2]), 0.5, 1e-9)
`,
    },
    solution: `import math


def waste(ps, lengths):
    if sum(2.0**-n for n in lengths) > 1:
        return None
    average = sum(p * n for p, n in zip(ps, lengths))
    entropy = sum(-p * math.log2(p) for p in ps if p > 0)
    return average - entropy
`,
    hints: [
      "Which inequality says whether a prefix code has these lengths?",
      "The waste is the average length less the entropy.",
    ],
  }),
  written({
    id: "src-prove",
    concept: "info.source-coding",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "co-prove",
    ...proof(
      "Let $X$ have finitely many values, each with a chance $p(x) > 0$. Prove that some prefix code has an average length $L$ equal to $H(X)$ if and only if every $p(x)$ is a power of $\\frac12$, that is, $p(x) = 2^{-k}$ for a whole number $k \\ge 0$. You may use Kraft's inequality, its converse, and Gibbs' inequality.",
      {
        rubric: [
          {
            criterion: "cases",
            guide: "Proves both directions, and says which one is being proved.",
            concepts: ["info.source-coding"],
          },
          {
            criterion: "strategy",
            guide:
              "For powers of ½ takes l(x) = log 1/p(x), checks that Kraft's sum is 1, gets a prefix code from the converse, and finds L = H(X).",
            concepts: ["info.prefix-codes", "info.source-coding"],
          },
          {
            criterion: "justified",
            guide:
              "Given L = H(X), writes L − H(X) as a divergence plus log 1/K, says that neither is negative, and concludes that both are 0.",
            concepts: ["info.kl", "info.source-coding"],
          },
          {
            criterion: "conclusion",
            guide: "From divergence 0 and K = 1 concludes p(x) = 2^(−l(x)) for every x, with l(x) a whole number.",
            concepts: ["info.kl", "info.prefix-codes"],
          },
        ],
        solution: [
          "Suppose first that $p(x) = 2^{-l(x)}$ with whole numbers $l(x)$. Then $\\sum_x 2^{-l(x)} = \\sum_x p(x) = 1$, so by the converse of Kraft's inequality there is a prefix code with these lengths.",
          "Its average length is $L = \\sum_x p(x)\\,l(x) = \\sum_x p(x)\\log\\frac{1}{p(x)} = H(X)$.",
          "Now suppose that a prefix code with lengths $l(x)$ has $L = H(X)$. Let $K = \\sum_x 2^{-l(x)}$ and $r(x) = 2^{-l(x)} / K$, which is a distribution.",
          "Since $l(x) = \\log\\frac{1}{r(x)} + \\log\\frac1K$, averaging over $p$ gives $L - H(X) = D(p \\| r) + \\log\\frac1K$.",
          "By Gibbs' inequality $D(p \\| r) \\ge 0$, and by Kraft's $K \\le 1$, so $\\log\\frac1K \\ge 0$. The two add to 0, so each is 0.",
          "So $K = 1$, and $D(p \\| r) = 0$ gives $p = r$. Hence $p(x) = 2^{-l(x)}$ for every $x$, and $l(x)$ is a whole number, being a length. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "(⇐) If p(x) = 2^(−l(x)) for whole l(x), Kraft's sum is Σ p(x) = 1, so a prefix code with lengths l(x) exists. L = Σ p(x) l(x) = Σ p(x) log 1/p(x) = H(X).",
              "(⇒) Take a prefix code with L = H(X). Set K = Σ 2^(−l(x)) ≤ 1 and r(x) = 2^(−l(x))/K. Then L − H(X) = Σ p(x) log(p(x)/2^(−l(x))) = D(p‖r) − log K.",
              "D(p‖r) ≥ 0 by Gibbs, and −log K ≥ 0 since K ≤ 1. Their sum is 0, so both are 0.",
              "Then K = 1 and p = r, so p(x) = 2^(−l(x)), a power of ½.",
            ].join("\n"),
            scores: { cases: 2, strategy: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "Kraft not checked",
            answer: [
              "If all the chances are powers of ½, give x a codeword of length l(x) = log 1/p(x). Then L = Σ p(x) log 1/p(x) = H(X).",
              "Conversely let L = H(X). With K = Σ 2^(−l(x)) and r = 2^(−l)/K we have L = H(X) + D(p‖r) + log 1/K.",
              "Both extra terms are at least 0, by Gibbs and by Kraft, so both must be 0.",
              "So p(x) = r(x) = 2^(−l(x)) for each x, as wanted.",
            ].join("\n"),
            scores: { cases: 2, strategy: 1, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "one direction, the other assumed",
            answer: [
              "If p(x) = 2^(−k) then log 1/p(x) = k is a whole number, so a codeword of length k can be used and L = H(X).",
              "Conversely, if L = H(X) then every codeword must have length log 1/p(x), because that is the ideal length.",
              "Lengths are whole numbers, so p(x) is a power of ½.",
            ].join("\n"),
            scores: { cases: 1, strategy: 1, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "unjustified-step",
          },
        ],
        hints: [
          "There are two directions. In one you build a code, and in the other you are given one.",
          "Turn the lengths into a distribution, and write L − H(X) as a sum of two terms that cannot be negative.",
        ],
      },
    ),
  }),

  // Huffman coding.
  written({
    id: "huf-first",
    concept: "info.huffman",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "co-huffman",
    prompt:
      "Letters $a$, $b$, $c$, $d$ and $e$ have chances 0.35, 0.1, 0.25, 0.12 and 0.18. Which two does Huffman's algorithm join first?",
    question: { kind: "choice", options: ["$a$ and $c$", "$d$ and $e$", "$b$ and $d$", "$a$ and $b$"] },
    key: { kind: "choice", correct: 2, options: 4 },
    explanation:
      "The two lightest are b, with 0.1, and d, with 0.12. They end up deepest in the tree, with the longest codewords.",
    hints: ["Which symbols deserve the longest codewords?", "Join the two lightest."],
  }),
  written({
    id: "huf-second",
    concept: "info.huffman",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "co-huffman",
    prompt:
      "Five symbols have chances 0.3, 0.28, 0.2, 0.12 and 0.1. What is the weight of the second tree that Huffman's algorithm makes by joining?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.42 },
    wrong: ["0.22", "0.48", "0.5"],
    explanation: "First 0.12 + 0.1 = 0.22. Then the two lightest are 0.2 and that 0.22, which make 0.42.",
    hints: ["Make the first join, and put the new tree back with the rest.", "Which two are the lightest now?"],
    check: infopy('num("0.1") + num("0.12") + num("0.2")'),
  }),
  written({
    id: "huf-average",
    concept: "info.huffman",
    mode: "fluency",
    difficulty: 0,
    seconds: 65,
    slot: "co-huffman",
    prompt: "Four symbols have chances 0.5, 0.2, 0.2 and 0.1. How many bits a symbol does Huffman's code average?",
    question: { kind: "number" },
    key: { kind: "number", value: 1.8 },
    wrong: ["2", "2.25", "1.76"],
    explanation: "The joins weigh 0.3, 0.5 and 1, and these add to 1.8. The lengths are 1, 2, 3 and 3.",
    hints: ["Join the two lightest, three times.", "The average is the sum of the weights of the joined trees."],
    check: infopy('best(["0.5", "0.2", "0.2", "0.1"])'),
  }),
  written({
    id: "huf-exact",
    concept: "info.huffman",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "co-huffman",
    prompt: "For which of these chances does Huffman's code waste nothing at all?",
    question: {
      kind: "choice",
      options: [
        "0.4, 0.3, 0.2, 0.1",
        "$\\frac13$, $\\frac13$, $\\frac13$",
        "0.9, 0.1",
        "$\\frac14$, $\\frac14$, $\\frac14$, $\\frac18$, $\\frac18$",
      ],
    },
    key: { kind: "choice", correct: 3, options: 4 },
    explanation:
      "Its chances are all powers of ½, so each surprise is a whole number of bits, and each codeword can be exactly that long.",
    hints: ["When is a surprise a whole number of bits?", "Look for chances that are all powers of ½."],
  }),
  written({
    id: "huf-swap",
    concept: "info.huffman",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 60,
    slot: "co-huffman",
    prompt:
      "In some code a symbol with chance 0.3 has a codeword of 4 bits, and one with chance 0.05 has a codeword of 2 bits. The two swap codewords. By how many bits a symbol does the average length fall?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.5 },
    wrong: ["0.7", "0.6", "2"],
    explanation:
      "The common one gains 0.3 × 2 = 0.6, and the rare one loses 0.05 × 2 = 0.1. This is the exchange behind Huffman's proof.",
    hints: ["What does the first symbol save on average?", "What does the second one lose?"],
    check: infopy('avg_len(["0.3", "0.05"], [4, 2]) - avg_len(["0.3", "0.05"], [2, 4])'),
  }),
  written({
    id: "huf-letters",
    concept: "info.huffman",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 100,
    slot: "co-huffman",
    prompt:
      "A text of 100 letters has 42 $a$s, 20 $b$s, 15 $c$s, 13 $d$s and 10 $e$s. How many bits does it take in Huffman's code?",
    question: { kind: "number" },
    key: { kind: "number", value: 216 },
    explanation:
      "Joins: 10 + 13 = 23, 15 + 20 = 35, 23 + 35 = 58, 42 + 58 = 100. They add to 216: a gets 1 bit and the others 3.",
    hints: ["Join the two lightest until one tree is left.", "Add the weights of all the trees you made."],
    check: infopy("best([42, 20, 15, 13, 10])"),
  }),
  written({
    id: "huf-overhead",
    concept: "info.huffman",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "co-huffman",
    prompt:
      "Three symbols have chances 0.94, 0.03 and 0.03, and an entropy of about 0.387 bits. How many bits a symbol does Huffman's code use beyond the entropy, to 2 decimal places?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.67 },
    explanation:
      "Its lengths are 1, 2 and 2, so it averages 1.06 bits. That is 0.673 too many, as no codeword can be shorter than a bit.",
    hints: ["What are the lengths of the three codewords?", "Take the entropy from the average length."],
    check: infopyr('best(["0.94", "0.03", "0.03"]) - ent(["0.94", "0.03", "0.03"])', 2),
  }),
  written({
    id: "huf-equal",
    concept: "info.huffman",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 80,
    slot: "co-huffman",
    prompt: "A fair die is thrown. What is the exact average length of Huffman's code for its six faces?",
    question: { kind: "expression" },
    key: { kind: "expression", expected: "\\frac{8}{3}" },
    explanation:
      "The joins, in sixths, weigh 2, 2, 2, 4 and 6, which add to 16. So the average is 16/6 = 8/3: two faces get 2 bits and four get 3. The entropy is 2.585.",
    hints: ["Give each face a weight of 1, and join.", "Divide the total by 6."],
    check: infopyq("best([F(1, 6)] * 6)"),
  }),
  written({
    id: "huf-total",
    concept: "info.huffman",
    mode: "reasoning",
    difficulty: 0,
    slot: "co-huffman",
    prompt:
      "Define `total_bits(counts)`: how many bits a text takes in Huffman's code, where `counts` lists how often each of its symbols comes up. There are two symbols or more.",
    question: {
      kind: "code",
      fileName: "total_bits.py",
      starterCode: `import heapq


def total_bits(counts):
    return 0
`,
      tests: `def test_two_symbols_take_a_bit_each():
    expect_equal(total_bits([5, 9]), 14)


def test_powers_of_two():
    expect_equal(total_bits([4, 2, 1, 1]), 14)


def test_five_letters():
    expect_equal(total_bits([40, 25, 15, 12, 8]), 215)


def test_the_order_does_not_matter():
    expect_equal(total_bits([8, 40, 12, 25, 15]), 215)


def test_all_equal():
    expect_equal(total_bits([1] * 8), 24)
    expect_equal(total_bits([1] * 6), 16)


def test_a_very_deep_tree():
    expect_equal(total_bits([1, 1, 2, 3, 5, 8, 13, 21]), 132)
`,
    },
    solution: `import heapq


def total_bits(counts):
    heap = list(counts)
    heapq.heapify(heap)
    total = 0
    while len(heap) > 1:
        joined = heapq.heappop(heap) + heapq.heappop(heap)
        total += joined
        heapq.heappush(heap, joined)
    return total
`,
    hints: ["A heap hands over the lightest tree each time.", "Each join adds one bit to every symbol inside it."],
  }),
  written({
    id: "huf-code",
    concept: "info.huffman",
    mode: "reasoning",
    difficulty: 1,
    slot: "co-huffman",
    prompt:
      "Define `huffman(counts)`, where `counts` maps two or more symbols to how often they come up. Return a dictionary from each symbol to its codeword, a string of 0s and 1s, in a prefix code with the least total length.",
    question: {
      kind: "code",
      fileName: "huffman.py",
      starterCode: `import heapq


def huffman(counts):
    return {symbol: "" for symbol in counts}
`,
      tests: `def check(counts, least):
    code = huffman(counts)
    expect_equal(set(code), set(counts))
    words = list(code.values())
    expect_equal(set("".join(words)) <= {"0", "1"}, True)
    clashes = [(a, b) for i, a in enumerate(words) for j, b in enumerate(words) if i != j and b.startswith(a)]
    expect_equal(clashes, [])
    expect_equal(sum(counts[s] * len(code[s]) for s in counts), least)


def test_two_symbols():
    check({"a": 3, "b": 1}, 4)


def test_powers_of_two():
    check({"a": 4, "b": 2, "c": 1, "d": 1}, 14)


def test_five_letters():
    check({"a": 40, "b": 8, "c": 15, "d": 12, "e": 25}, 215)


def test_all_equal():
    check({str(i): 1 for i in range(6)}, 16)


def test_a_very_deep_tree():
    check(dict(zip("abcdefgh", [21, 13, 8, 5, 3, 2, 1, 1])), 132)


def test_symbols_that_are_not_letters():
    check({10: 7, (0, 1): 7, None: 7}, 35)
`,
    },
    solution: `import heapq


def huffman(counts):
    heap = [(n, i, [symbol]) for i, (symbol, n) in enumerate(counts.items())]
    heapq.heapify(heap)
    code = {symbol: "" for symbol in counts}
    i = len(heap)
    while len(heap) > 1:
        n0, _, left = heapq.heappop(heap)
        n1, _, right = heapq.heappop(heap)
        for symbol in left:
            code[symbol] = "0" + code[symbol]
        for symbol in right:
            code[symbol] = "1" + code[symbol]
        heapq.heappush(heap, (n0 + n1, i, left + right))
        i += 1
    return code
`,
    hints: [
      "Keep with each tree the list of its symbols. A join puts one more bit in front of all their codewords.",
      "Two trees may weigh the same. Put a counter after the weight, so that the heap never has to compare symbols.",
    ],
  }),
];
