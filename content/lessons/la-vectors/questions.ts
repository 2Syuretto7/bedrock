import "server-only";
import { proof } from "@/content/make";
import { written } from "@/engine/learn/items";

const M = "__import__('math')";
/** The questions written for Vectors, each served as written. */
export const questions = [
  // Vectors.
  written({
    id: "vec-combine",
    concept: "la.vectors",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "vec-add",
    prompt: "$u = (3, -1, 2)$ and $v = (1, 4, -2)$. What is the second entry of $2u - v$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    wrong: ["2", "-5", "-10"],
    explanation:
      "Work entry by entry: the second entries are −1 and 4, so the second entry of 2u − v is 2 × (−1) − 4 = −6. Adding v instead of taking it away gives 2.",
    hints: ["Only the second entries matter.", "Double u's second entry, then take away v's."],
    check: "2 * (-1) - 4",
  }),
  written({
    id: "vec-parallel",
    concept: "la.vectors",
    mode: "reasoning",
    difficulty: 0,
    seconds: 50,
    slot: "vec-add",
    prompt: "For which number $k$ is $(-2, k, 6)$ a multiple of $(1, 3, -3)$?",
    question: { kind: "number" },
    key: { kind: "number", value: -6 },
    explanation: "The first entries say the multiple is −2, and the third agree: −2 × (−3) = 6. So k = −2 × 3 = −6.",
    hints: ["Which multiple turns 1 into −2?", "Check it against the third entries, then use it on the second."],
    check: "-2 * 3",
  }),
  // Linear combinations.
  written({
    id: "vec-solve",
    concept: "la.linear-combinations",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "vec-combine",
    prompt: "The numbers $a$ and $b$ make $a(2, 1) + b(1, -1) = (7, 5)$. What is $b$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    explanation:
      "Each entry gives an equation: 2a + b = 7 and a − b = 5. Adding them gives 3a = 12, so a = 4, and then b = a − 5 = −1. Check: 4(2, 1) − (1, −1) = (7, 5).",
    hints: ["Write one equation for each entry.", "Add the two equations to get rid of b."],
    check: "next(b for a in range(-10, 11) for b in range(-10, 11) if 2 * a + b == 7 and a - b == 5)",
  }),
  written({
    id: "vec-write-combine",
    concept: "la.linear-combinations",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "vec-combine",
    prompt:
      "Vectors are lists of numbers. Define `combine(coefficients, vectors)` that returns the linear combination of the vectors with those coefficients, as a list, and `length(v)`. `combine` raises `ValueError` when there are no vectors, when the numbers of coefficients and vectors differ, or when the vectors are not all the same size. Then print `length(combine([2, -1], [[1, 2, 3], [0, 1, 0]]))`.",
    question: {
      kind: "code",
      fileName: "combine.py",
      starterCode: `def combine(coefficients, vectors):
    return []


def length(v):
    return 0.0
`,
      tests: `def test_combine():
    expect_equal(combine([2, -1], [[1, 0, 2], [3, 1, 1]]), [-1, -1, 3])
    expect_equal(combine([3], [[1, -2]]), [3, -6])
    expect_equal(combine([0, 0, 0], [[1], [2], [3]]), [0])


def test_length():
    expect_equal(length([3, 4]), 5)
    expect_equal(length([2, -3, 6]), 7)
    expect_equal(length([0, 0]), 0)


def test_bad_input():
    with expect_raises(ValueError):
        combine([], [])
    with expect_raises(ValueError):
        combine([1, 2], [[1, 2]])
    with expect_raises(ValueError):
        combine([1, 1], [[1, 2], [1, 2, 3]])


def test_program():
    expect_equal(output(), "7.0\\n")
`,
    },
    solution: `import math


def combine(coefficients, vectors):
    if not vectors or len(coefficients) != len(vectors):
        raise ValueError("one coefficient for each vector, and at least one vector")
    size = len(vectors[0])
    if any(len(v) != size for v in vectors):
        raise ValueError("the vectors are not all the same size")
    return [sum(c * v[i] for c, v in zip(coefficients, vectors)) for i in range(size)]


def length(v):
    return math.sqrt(sum(x * x for x in v))


print(length(combine([2, -1], [[1, 2, 3], [0, 1, 0]])))
`,
    hints: [
      "Entry i of the combination is the sum of each coefficient times entry i of its vector.",
      "Check the sizes first, and raise before working anything out.",
    ],
  }),
  // Length.
  written({
    id: "vec-length",
    concept: "la.length",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "vec-length",
    prompt: "What is the length of the vector $(2, -3, 6)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["11", "5", "49"],
    explanation:
      "Square each entry, add, and take the square root: 4 + 9 + 36 = 49, and √49 = 7. Adding the entries' sizes gives 11, and forgetting the root gives 49.",
    hints: ["Square each entry first; the minus sign goes.", "Then add the squares and take the square root."],
    check: `${M}.sqrt(2 ** 2 + 3 ** 2 + 6 ** 2)`,
  }),
  written({
    id: "vec-unit",
    concept: "la.length",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "vec-length",
    prompt: "The unit vector pointing the same way as $(6, -8)$ is $(a, b)$. What is $a$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.6 },
    wrong: ["6", "-0.75", "0.8"],
    explanation:
      "The length of (6, −8) is √(36 + 64) = 10, and dividing every entry by it gives (0.6, −0.8), which has length 1 and points the same way.",
    hints: ["Find the vector's length first.", "Divide each entry by the length."],
    check: "6 / (6 ** 2 + 8 ** 2) ** 0.5",
  }),
  written({
    id: "vec-distance",
    concept: "la.length",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "vec-length",
    prompt: "What is the distance between the points $(1, 5, -2)$ and $(3, 1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 6 },
    wrong: ["10", "36", "4"],
    explanation:
      "The vector from one point to the other is (2, −4, 4), and its length is √(4 + 16 + 16) = √36 = 6. Adding the sizes of the differences gives 10.",
    hints: ["Subtract the points entry by entry.", "The distance is the length of the difference."],
    check: `${M}.dist((1, 5, -2), (3, 1, 2))`,
  }),
  written({
    id: "vec-scale",
    concept: "la.length",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 40,
    slot: "vec-length",
    prompt: "A vector $v$ has length 5. What is the length of $-3v$?",
    question: { kind: "number" },
    key: { kind: "number", value: 15 },
    wrong: ["-15", "5", "45"],
    explanation:
      "Scaling by a number multiplies the length by its size: |−3v| = 3 × 5 = 15. The minus sign turns the arrow round but a length is never negative.",
    hints: ["What does multiplying every entry by −3 do to each square?", "|av| = |a| |v|."],
    check: "abs(-3) * 5",
  }),
  written({
    id: "vec-many",
    concept: "la.length",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "vec-length",
    prompt: "A vector in $\\mathbb{R}^{100}$ has every one of its 100 entries equal to 3. What is its length?",
    question: { kind: "number" },
    key: { kind: "number", value: 30 },
    explanation:
      "The squares add to 100 × 9 = 900, and √900 = 30. A vector of n equal entries c has length |c|√n, so length grows only with the square root of the number of dimensions.",
    hints: ["Every square is the same.", "How many of them are there?"],
    check: `${M}.sqrt(sum(3 ** 2 for _ in range(100)))`,
  }),
  // Vectors, more.
  written({
    id: "vec-missing",
    concept: "la.vectors",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "vec-add",
    prompt: "$u + v = (5, -1, 3)$ and $u = (2, 4, -1)$. What is the third entry of $v$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "-4", "3"],
    explanation: "v = (u + v) − u, entry by entry, so its third entry is 3 − (−1) = 4.",
    hints: ["v is the sum take away u.", "Only the third entries matter."],
    check: "3 - (-1)",
  }),
  written({
    id: "vec-tip",
    concept: "la.vectors",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "vec-add",
    prompt:
      "An arrow starts at the point $P = (-2, 7)$ and is the vector $(5, -3)$. What is the second entry of the point where it ends?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["10", "-4", "3"],
    explanation: "It ends at P + (5, −3) = (−2 + 5, 7 − 3) = (3, 4), so the second entry is 4.",
    hints: ["Where an arrow ends is where it starts plus the vector.", "Add the second entries."],
    check: "7 + (-3)",
  }),
  written({
    id: "vec-fourth-corner",
    concept: "la.vectors",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "vec-add",
    prompt:
      "$ABCD$ is a parallelogram, its corners in that order round it, with $A = (1, 2)$, $B = (6, 3)$ and $C = (8, 7)$. What is the first entry of $D$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    wrong: ["13", "-3", "15"],
    explanation:
      "In a parallelogram the arrow from A to D is the arrow from B to C, (8, 7) − (6, 3) = (2, 4). So D = A + (2, 4) = (3, 6), and the first entry is 3.",
    hints: ["Opposite sides of a parallelogram are the same arrow.", "D = A + (C − B)."],
    check: "1 + 8 - 6",
  }),
  written({
    id: "vec-negative",
    concept: "la.vectors",
    mode: "fluency",
    difficulty: -1,
    seconds: 35,
    slot: "vec-add",
    prompt: "$v = (3, -5, 0)$. What is the second entry of $-2v$?",
    question: { kind: "number" },
    key: { kind: "number", value: 10 },
    wrong: ["-10", "-7", "3"],
    explanation:
      "Scaling multiplies every entry: −2 × (−5) = 10. The vector points the opposite way and is twice as long.",
    hints: ["Multiply each entry by −2.", "Two minus signs make a plus."],
    check: "-2 * (-5)",
  }),
  written({
    id: "vec-two-thirds",
    concept: "la.vectors",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "vec-add",
    prompt:
      "The point $R$ lies on the segment from $P = (1, -2)$ to $Q = (10, 4)$, two thirds of the way from $P$ to $Q$. What is the first entry of $R$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    explanation: "R = P + ⅔(Q − P), and Q − P = (9, 6), so R = (1, −2) + (6, 4) = (7, 2). Its first entry is 7.",
    hints: ["Find the arrow from P to Q.", "Walk two thirds of it from P."],
    check: "1 + 2 * (10 - 1) / 3",
  }),
  written({
    id: "vec-centroid",
    concept: "la.vectors",
    mode: "reasoning",
    difficulty: 1,
    seconds: 80,
    slot: "vec-add",
    prompt:
      "$M$ is the midpoint of $B = (4, 6)$ and $C = (8, 0)$. The point $G$ is two thirds of the way from $A = (0, 0)$ to $M$. What is the second entry of $G$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "M = ½(B + C) = (6, 3), and G = A + ⅔(M − A) = ⅔(6, 3) = (4, 2). G is the average of the three corners, ⅓(A + B + C) = (4, 2), the centre of the triangle.",
    hints: ["Find M first: the average of B and C.", "Then walk two thirds of the way from A to M."],
    check: "2 * ((6 + 0) / 2) / 3",
  }),
  written({
    id: "vec-prove-midpoints",
    concept: "la.vectors",
    mode: "reasoning",
    difficulty: 1,
    slot: "vec-prove",
    ...proof(
      "Let $A$, $B$ and $C$ be points, $M$ the midpoint of $AB$ and $N$ the midpoint of $AC$. Prove with vectors that $N - M = \\tfrac{1}{2}(C - B)$: the segment joining the two midpoints is parallel to $BC$ and half as long.",
      {
        rubric: [
          {
            criterion: "definitions",
            guide: "Writes each midpoint as a vector, M = ½(A + B) and N = ½(A + C), from P + ½(Q − P) = ½(P + Q).",
            concepts: ["la.vectors"],
          },
          {
            criterion: "justified",
            guide:
              "Subtracts using the rules for adding and scaling vectors, entry by entry: N − M = ½(A + C) − ½(A + B) = ½C − ½B = ½(C − B), with the A terms cancelling.",
            concepts: ["la.vectors"],
          },
          {
            criterion: "conclusion",
            guide:
              "Concludes that N − M is a multiple of C − B, so the segments are parallel, and that its length is half, since scaling by ½ halves a length.",
            concepts: ["la.length"],
          },
        ],
        solution: [
          "The midpoint of $AB$ is $M = A + \\tfrac{1}{2}(B - A) = \\tfrac{1}{2}(A + B)$, and in the same way $N = \\tfrac{1}{2}(A + C)$.",
          "So $N - M = \\tfrac{1}{2}(A + C) - \\tfrac{1}{2}(A + B) = \\tfrac{1}{2}A + \\tfrac{1}{2}C - \\tfrac{1}{2}A - \\tfrac{1}{2}B = \\tfrac{1}{2}(C - B)$, by the rules for adding and scaling, which work entry by entry.",
          "So the arrow from $M$ to $N$ is $\\tfrac{1}{2}$ times the arrow from $B$ to $C$: the two are parallel, and since scaling by $\\tfrac{1}{2}$ halves a length, $|N - M| = \\tfrac{1}{2}|C - B|$. $\\blacksquare$",
        ].join("\n"),
        anchors: [
          {
            label: "complete",
            answer: [
              "M = (A + B)/2 and N = (A + C)/2, as a midpoint is the average of the ends.",
              "N − M = (A + C)/2 − (A + B)/2 = (C − B)/2, the A's cancelling.",
              "So MN is half of BC as a vector: parallel to it, and half as long since |½v| = ½|v|.",
            ].join("\n"),
            scores: { definitions: 2, justified: 2, conclusion: 2 },
            failsAt: null,
          },
          {
            label: "a drawing for a proof",
            answer: [
              "Draw a triangle and join the midpoints of two sides.",
              "The line looks parallel to the third side and about half its length.",
              "So N − M = ½(C − B).",
            ].join("\n"),
            scores: { definitions: 0, justified: 0, conclusion: 1 },
            failsAt: 2,
            failure: "non-sequitur",
          },
          {
            label: "midpoint written wrongly",
            answer: [
              "M = B − A over 2 and N = C − A over 2.",
              "So N − M = (C − A)/2 − (B − A)/2 = (C − B)/2.",
              "So MN is parallel to BC and half as long.",
            ].join("\n"),
            scores: { definitions: 0, justified: 1, conclusion: 1 },
            failsAt: 1,
            failure: "unjustified-step",
          },
        ],
        hints: ["Write each midpoint as a vector in terms of the corners.", "Subtract, and see which corner cancels."],
      },
    ),
  }),
  // Linear combinations, more.
  written({
    id: "lc-e3",
    concept: "la.linear-combinations",
    mode: "fluency",
    difficulty: -1,
    seconds: 40,
    slot: "vec-combine",
    prompt: "$(4, -2, 7) = a(1, 0, 0) + b(0, 1, 0) + c(0, 0, 1)$. What is $c$?",
    question: { kind: "number" },
    key: { kind: "number", value: 7 },
    wrong: ["4", "-2", "1"],
    explanation:
      "The combination is (a, b, c), so matching entries gives a = 4, b = −2 and c = 7: every vector is a combination of these three, with its own entries as the numbers.",
    hints: ["Work out a(1, 0, 0) + b(0, 1, 0) + c(0, 0, 1).", "Match the third entries."],
    check: "7",
  }),
  written({
    id: "lc-both-ways",
    concept: "la.linear-combinations",
    mode: "fluency",
    difficulty: 0,
    seconds: 50,
    slot: "vec-combine",
    prompt: "$a(1, 1) + b(1, -1) = (6, 2)$. What is $a$?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    wrong: ["2", "6", "3"],
    explanation: "The entries say a + b = 6 and a − b = 2. Adding them gives 2a = 8, so a = 4, and b = 2.",
    hints: ["Write one equation for each entry.", "Add the two equations."],
    check: "next(a for a in range(-9, 10) for b in range(-9, 10) if a + b == 6 and a - b == 2)",
  }),
  written({
    id: "lc-three",
    concept: "la.linear-combinations",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "vec-combine",
    prompt: "$u = (1, 2)$ and $v = (3, -1)$. What is the second entry of $2u - 3v + (u + v)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 8 },
    wrong: ["4", "7", "-4"],
    explanation: "Collect the multiples first: 2u − 3v + u + v = 3u − 2v. Its second entry is 3 × 2 − 2 × (−1) = 8.",
    hints: ["Collect the u's and the v's first.", "Then work out the second entry."],
    check: "2 * 2 - 3 * (-1) + (2 + (-1))",
  }),
  written({
    id: "lc-zero-combo",
    concept: "la.linear-combinations",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "vec-combine",
    prompt: "$a(2, -1) + b(4, -2) = (0, 0)$ and $a = 2$. What is $b$?",
    question: { kind: "number" },
    key: { kind: "number", value: -1 },
    wrong: ["1", "-2", "0"],
    explanation:
      "The first entries say 2a + 4b = 0, so 4 + 4b = 0 and b = −1; the second entries agree, −2 + 2 = 0. The two vectors are parallel, so a combination of them other than 0 times each can still be the zero vector.",
    hints: ["Use the first entries.", "Check with the second."],
    check: "next(b for b in range(-9, 10) if 2 * 2 + 4 * b == 0 and -2 - 2 * b == 0)",
  }),
  written({
    id: "lc-plane-k",
    concept: "la.linear-combinations",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "vec-combine",
    prompt: "For which number $k$ is $(1, k, 5)$ a linear combination of $(1, 0, 1)$ and $(0, 1, 2)$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "a(1, 0, 1) + b(0, 1, 2) = (a, b, a + 2b). Matching (1, k, 5) needs a = 1 and b = k, and then a + 2b = 1 + 2k = 5, so k = 2.",
    hints: ["Write out a general combination.", "The first two entries fix a and b; the third must then agree."],
    check: "next(k for k in range(-9, 10) if 1 + 2 * k == 5)",
  }),
  written({
    id: "lc-not-reach",
    concept: "la.linear-combinations",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "vec-combine",
    prompt: "For which number $k$ do the combinations of $(2, k)$ and $(3, 6)$ fill only a line, not the whole plane?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation:
      "Two vectors in the plane fill only a line when they are parallel. (2, k) is a multiple of (3, 6) when it is ⅔ of it, (2, 4), so k = 4.",
    hints: ["When do two vectors fail to fill the plane?", "Which multiple of (3, 6) has first entry 2?"],
    check: "next(k for k in range(-9, 10) if 2 * 6 - 3 * k == 0)",
  }),
  written({
    id: "lc-two-ways",
    concept: "la.linear-combinations",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 70,
    slot: "vec-combine",
    prompt: "$(5, 5) = a(1, 2) + b(3, 1)$. What is $a + b$?",
    question: { kind: "number" },
    key: { kind: "number", value: 3 },
    explanation:
      "The entries say a + 3b = 5 and 2a + b = 5. Twice the first minus the second gives 5b = 5, so b = 1 and a = 2: a + b = 3.",
    hints: ["Write one equation for each entry.", "Eliminate a."],
    check: "next(a + b for a in range(-9, 10) for b in range(-9, 10) if a + 3 * b == 5 and 2 * a + b == 5)",
  }),
  // Length, more.
  written({
    id: "len-unit-k",
    concept: "la.length",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "vec-length",
    prompt: "$(0.6, k)$ is a unit vector and $k > 0$. What is $k$?",
    question: { kind: "number" },
    key: { kind: "number", value: 0.8 },
    wrong: ["0.4", "0.64", "1.6"],
    explanation: "A unit vector has length 1, so 0.36 + k² = 1, k² = 0.64 and k = 0.8.",
    hints: ["Its length is 1, so the squares of its entries add to 1.", "Take the square root at the end."],
    check: "__import__('math').sqrt(1 - 0.36)",
  }),
  written({
    id: "len-find-k",
    concept: "la.length",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "vec-length",
    prompt: "For which positive number $k$ does $(k, 2, 4)$ have length 6?",
    question: { kind: "number" },
    key: { kind: "number", value: 4 },
    explanation: "Its length squared is k² + 4 + 16 = 36, so k² = 16 and k = 4.",
    hints: ["Square both sides: the length squared is the sum of the squares.", "Solve for k², then k."],
    check: "__import__('math').sqrt(36 - 4 - 16)",
  }),
  written({
    id: "len-equidistant",
    concept: "la.length",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "vec-length",
    prompt: "The point $(x, 0)$ is the same distance from $(1, 3)$ as from $(5, 1)$. What is $x$?",
    question: { kind: "number" },
    key: { kind: "number", value: 2 },
    explanation:
      "Equal distances have equal squares: (x − 1)² + 9 = (x − 5)² + 1. Expanding, x² − 2x + 10 = x² − 10x + 26, so 8x = 16 and x = 2. Both distances are then √10.",
    hints: ["Square both distances so the roots go.", "The x² terms cancel."],
    check: "next(x for x in range(-20, 21) if (x - 1) ** 2 + 9 == (x - 5) ** 2 + 1)",
  }),
];
